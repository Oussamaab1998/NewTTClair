/**
 * Content loader: validates exercise JSON, then makes every shown value come
 * from the engine (CLAUDE.md hard rule 1).
 * - `\val{id}` in math / latex / writeup strings -> the engine value of `values[id]`.
 * - Numeric options get their label from `value`; the correct option is found by engine value.
 * - Parity answers: the correct option is the one stating the engine's parity of the function.
 * - Typed answers resolve to an exact fraction.
 * - Every formula must parse with the native math renderer (no raw-LaTeX fallback in lessons).
 * Never throws on bad content: returns the list of problems.
 */
import { componentKind, resolveSpec } from '../components/registry';
import type { ComponentSpec } from '../components/contract';
import { matchesFn, parity } from '../engine/analysis';
import { runEngineCall, runSetCall, type CallContext } from '../engine/calls';
import { parseExpression } from '../engine/expression';
import type { LinesSpec } from '../lesson/lines/check';
import {
  fractionToLatex,
  fractionToPlain,
  parseNumeric,
} from '../engine/format';
import { equals, type Fraction } from '../engine/rational';
import { freshCandidateOk } from '../engine/urnVariants';
import { runProcedure, type ProcedureId } from '../engine/procedures';
import {
  enumerateOutcomes,
  satisfies,
  type EventSpec,
} from '../engine/probability';
import { parseLatexSubset } from '../lesson/math/latexSubset';
import { HIS_BLANK } from '../method/findings';
import { warmupIssues } from '../warmup/warmup';
import { expandMethodSteps } from '../method/expand';
import { buildGraphFor, templateOf, type GraphCtx } from '../method/templates';
import { mutationLibrary } from '../method/library';
import { validateCards } from '../method/cards';
import { geoProofIssues } from '../method/templatesGeo';
import { ballsOf } from '../method/repair';
import { kindOf as kindOfReason } from '../proof/judge';
import { misconceptionsOf, stepsOf, type ProofSpec } from '../proof/schema';
import { reasonById } from './reasons';
import type { Graph } from '../method/graph';
import {
  mutationsFor,
  type ExtraCandidate,
  type MutationTable,
} from '../method/mutations';
import {
  ExerciseSchema,
  MisconceptionLibrarySchema,
  type AnswerSpec,
  type EngineFnRef,
  type Block,
  type Exercise,
  type KeypadKind,
  type Misconception,
  type Rich,
  type Step,
} from './schema';

export type ResolvedAnswer =
  | { kind: 'option'; optionId: string }
  | {
      kind: 'number';
      value: Fraction;
      /** Known wrong procedures with their engine values, in table order (C2). */
      procedures?: ResolvedProcedure[];
    }
  /** Line-by-line writing: the engine-checked spec the reducer checks lines with. */
  | { kind: 'lines'; spec: LinesSpec }
  /** Method lesson: the plan, the read tap and the recipe carry their data in the step. */
  | { kind: 'method'; frame: 'plan' | 'read' | 'recipe' }
  /** A lines frame, a pick, a similar question or a proof chain: the expected graph and the slips of the block. */
  | {
      kind: 'method';
      frame: 'lines' | 'cards' | 'similar' | 'proof';
      graph: Graph;
      table: MutationTable;
      /** Authored wrong answers and procedure values, matched by value after the mutations. */
      extra: ExtraCandidate[];
    }
  /** A repair script: what each stage needs (a twin graph for a line, every group for a list). */
  | { kind: 'method'; frame: 'repair'; stages: ResolvedStage[] };

export interface ResolvedStage {
  graph?: Graph;
  table?: MutationTable;
  /** A list stage: every group, as sorted ball ids, and the balls in order. */
  groups?: string[][];
  balls?: { id: string; label: string }[];
}

export interface ResolvedProcedure {
  id: ProcedureId;
  misconceptionId: string;
  values: Fraction[];
}

export type AskedStep = Extract<
  Step,
  { kind: 'choice' | 'typed' | 'lines' | 'mframe' }
>;
export type LinesStep = Extract<Step, { kind: 'lines' }>;
const isAsked = (s: Step): s is AskedStep =>
  s.kind === 'choice' ||
  s.kind === 'typed' ||
  s.kind === 'lines' ||
  s.kind === 'mframe';
/** A component step whose registry kind is "task": it blocks the path like a question. */
export type TaskStep = Extract<Step, { kind: 'component' }>;

export const isTaskStep = (s: Step): boolean =>
  s.kind === 'component' && componentKind(s.component) === 'task';

const INTEGER_CALLS = new Set([
  'outcomeCount',
  'count',
  'choose',
  'countExpr',
  'intSetCount',
  'chooseSolve',
]);
const SIGNED_CALLS = new Set(['product', 'binomialCoef']);

/** Keys of a typed step: explicit, else from the answer's engine call (never from the value). */
export function keypadFor(step: Extract<Step, { kind: 'typed' }>): KeypadKind {
  if (step.keypad) {
    return step.keypad;
  }
  const fn = 'compute' in step.answer ? step.answer.compute.fn : '';
  return INTEGER_CALLS.has(fn)
    ? 'integer'
    : SIGNED_CALLS.has(fn)
    ? 'signed'
    : 'probability';
}

/** Can this raw value be typed with these keys? */
export function typeableOn(raw: string, keypad: KeypadKind): boolean {
  const allowed =
    keypad === 'integer'
      ? /^[0-9]+$/
      : keypad === 'signed'
      ? /^-?[0-9]+$/
      : /^[0-9/,]+$/;
  return allowed.test(raw);
}

export interface LoadedExercise {
  exercise: Exercise;
  /** Keyed by `stepKey`. */
  answers: ReadonlyMap<string, ResolvedAnswer>;
  misconceptionIds: ReadonlySet<string>;
  misconceptions: ReadonlyMap<string, Misconception>;
  /** Engine values of `exercise.values` (numeric checks). */
  values: ReadonlyMap<string, Fraction>;
}

export type LoadResult =
  | { ok: true; loaded: LoadedExercise }
  | { ok: false; errors: string[] };

/** Main-path steps: `1b/s3`; deep-dive mini questions: `dd:compl`; variants: `var:compl-bar`. */
export const stepKey = {
  main: (questionId: string, stepId: string) => `${questionId}/${stepId}`,
  mini: (deepDiveId: string) => `dd:${deepDiveId}`,
  variant: (variantId: string) => `var:${variantId}`,
};

const VAL = /\\val\{([A-Za-z0-9_.-]+)\}/g;

type Json = unknown;

function mapStrings(
  node: Json,
  fn: (s: string, key: string | undefined) => string,
  key?: string,
): Json {
  if (typeof node === 'string') {
    return fn(node, key);
  }
  if (Array.isArray(node)) {
    return node.map(child => mapStrings(child, fn, key));
  }
  if (node !== null && typeof node === 'object') {
    return Object.fromEntries(
      Object.entries(node).map(([k, v]) => [k, mapStrings(v, fn, k)]),
    );
  }
  return node;
}

function forEachString(
  node: Json,
  fn: (s: string, key: string | undefined) => void,
): void {
  mapStrings(node, (s, k) => {
    fn(s, k);
    return s;
  });
}

const MATH_KEYS = new Set(['math', 'latex']);

/** The engine context of a deep dive: its own experiment, else the exercise's. */
export function deepDiveContext(
  ex: Exercise,
  dive: Exercise['deepDives'][number],
): CallContext {
  const experiment = dive.experiment ?? ex.experiment;
  return experiment ? { experiment } : {};
}

/** "text", or "text+<Component>" when the deep dive has its interactive component. */
export function deepDiveRepresentation(
  dive: Exercise['deepDives'][number],
): string {
  const block = dive.blocks.find(b => b.type === 'component');
  const name =
    block?.type === 'component'
      ? block.spec.component
      : dive.mini?.kind === 'component'
      ? dive.mini.component.component
      : undefined;
  return name === undefined ? 'text' : `text+${name}`;
}

/** Before a deep dive's component: 1 to this many text / math blocks (untuned guess). */
export const DEEP_DIVE_TEXT_BLOCKS_MAX = 2;
/** ... with at most this many characters of text in total (untuned guess). */
export const DEEP_DIVE_TEXT_CHARS_MAX = 240;

/** The exercise's experiment named `name` (absent name: the exercise's own `experiment`). */
export function namedContext(
  ex: Pick<Exercise, 'experiment' | 'experiments'>,
  name: string | undefined,
): CallContext {
  const experiment =
    (name !== undefined ? ex.experiments?.[name] : undefined) ?? ex.experiment;
  return experiment ? { experiment } : {};
}

/**
 * The engine context of a question (a part): the experiment it names, else
 * the exercise's. Its values, typed answers, procedure rows, method graphs
 * and components are all computed on it.
 */
export function partContext(
  ex: Pick<Exercise, 'experiment' | 'experiments' | 'parts'>,
  part: string | { experiment?: string | undefined },
): CallContext {
  const q = typeof part === 'string' ? ex.parts.find(p => p.id === part) : part;
  return namedContext(ex, q?.experiment);
}

/**
 * The engine context of a variant: its own experiment, else the one of the
 * question it is for (its first step), else the exercise's.
 */
export function variantContext(
  ex: Exercise,
  variant: Exercise['variants'][number],
): CallContext {
  if (variant.experiment) {
    return { experiment: variant.experiment };
  }
  const partId = variant.forSteps[0]?.split('/')[0];
  return partId !== undefined
    ? partContext(ex, partId)
    : namedContext(ex, undefined);
}

function askedSteps(
  ex: Exercise,
): { key: string; step: AskedStep; ctx?: CallContext }[] {
  const out: { key: string; step: AskedStep; ctx?: CallContext }[] = [];
  for (const q of ex.parts) {
    const ctx = partContext(ex, q);
    for (const g of q.groups) {
      for (const s of g.steps) {
        if (isAsked(s)) {
          out.push({ key: stepKey.main(q.id, s.id), step: s, ctx });
        }
      }
    }
  }
  for (const d of ex.deepDives) {
    if (d.mini && isAsked(d.mini)) {
      out.push({
        key: stepKey.mini(d.id),
        step: d.mini,
        ctx: deepDiveContext(ex, d),
      });
    }
  }
  for (const v of ex.variants) {
    if (isAsked(v.step)) {
      out.push({
        key: stepKey.variant(v.id),
        step: v.step,
        ctx: variantContext(ex, v),
      });
    }
  }
  return out;
}

/**
 * A lines step: every written expression is checked against the engine
 * (start, goal, what a wrong line meant); known wrong lines must really be
 * wrong. Returns the spec the reducer checks lines with.
 */
function resolveLines(
  step: LinesStep,
  errors: string[],
  where: string,
): ResolvedAnswer | null {
  const vars = step.variables;
  const before = errors.length;
  const parses = (src: string, what: string) => {
    const r = parseExpression(src, { variables: vars });
    if (!r.ok) {
      errors.push(`${where}: ${what} does not parse (${r.error.code})`);
    }
    return r.ok;
  };
  const engine = (src: string, ref: EngineFnRef, what: string) => {
    const m = matchesFn(src, ref, vars[0]);
    if (!m.ok) {
      errors.push(
        `${where}: ${what} is not ${ref.fn} (${ref.transform}) by the engine${
          m.at !== undefined ? ` (differs at x = ${m.at})` : ''
        }`,
      );
    }
  };
  if (parses(step.goal, 'goal')) {
    engine(step.goal, step.goalIs, 'goal');
  }
  if (step.start !== undefined) {
    if (!step.startIs) {
      errors.push(`${where}: start needs startIs (engine reference)`);
    } else if (parses(step.start, 'start')) {
      engine(step.start, step.startIs, 'start');
    }
  }
  for (const w of step.knownWrong) {
    if (parses(w.expr, `known wrong ${w.expr}`)) {
      const ok = matchesFn(w.expr, step.goalIs, vars[0]);
      if (ok.ok) {
        errors.push(`${where}: known wrong ${w.expr} equals the goal`);
      }
    }
    if (w.meant !== undefined && parses(w.meant, `meant ${w.meant}`)) {
      engine(w.meant, step.goalIs, `meant ${w.meant}`);
    }
  }
  if (errors.length > before) {
    return null;
  }
  return { kind: 'lines', spec: linesSpecOf(step) };
}

/** What a lines step is checked with (loader, reducer and card share it). */
export function linesSpecOf(step: LinesStep): LinesSpec {
  return {
    variables: step.variables,
    ...(step.start !== undefined && { start: step.start }),
    goal: step.goal,
    knownWrong: step.knownWrong.map(w => ({
      expr: w.expr,
      misconceptionId: w.misconceptionId,
      ...(w.meant !== undefined && { meant: w.meant }),
    })),
  };
}

/** What a template builds on: the question's urn counts and its experiment. */
export function graphBase(ctx: CallContext): Omit<GraphCtx, 'inputs'> {
  const urn = urnOf(ctx);
  return {
    ...(urn && { urn }),
    ...(ctx.experiment && { experiment: ctx.experiment }),
  };
}

/** Cross-question inputs: the value of a node of an earlier method block (the student's sheet). */
function resolveInputs(
  ex: Exercise,
  inputs: Record<string, { from: string; node: string }> | undefined,
  errors: string[],
  where: string,
): Record<string, Fraction> {
  const out: Record<string, Fraction> = {};
  for (const [name, spec] of Object.entries(inputs ?? {})) {
    const [partId, methodId] = spec.from.split('/');
    const part = ex.parts.find(p => p.id === partId);
    const frame = part?.groups
      .flatMap(g => g.steps)
      .find(st => st.kind === 'mframe' && st.methodId === methodId && st.graph);
    if (!part || !frame || frame.kind !== 'mframe' || !frame.graph) {
      errors.push(`${where}: input ${name}: no method block ${spec.from}`);
      continue;
    }
    try {
      // Built on ITS question's experiment (a comité's total for a comité question).
      const g = buildGraphFor(frame.graph, {
        ...graphBase(partContext(ex, part)),
        inputs: {},
      });
      const node = g.nodes.find(n => n.id === spec.node);
      if (node) {
        out[name] = node.value;
      } else {
        errors.push(
          `${where}: input ${name}: ${spec.from} has no node ${spec.node}`,
        );
      }
    } catch (e) {
      errors.push(`${where}: input ${name}: ${(e as Error).message}`);
    }
  }
  return out;
}

const urnOf = (ctx: CallContext) => {
  const urn = ctx.experiment?.urn;
  if (!urn) {
    return undefined;
  }
  const reds = urn.filter(b => b.value === 1).length;
  const blacks = urn.filter(b => b.value === 0).length;
  return { reds, blacks, k: ctx.experiment!.k };
};

/** A method frame: the plan, the read tap and the recipe need nothing resolved; the others get their graph, their slips and their known wrong values. */
function resolveMethodFrame(
  step: Extract<Step, { kind: 'mframe' }>,
  ctx: CallContext,
  errors: string[],
  where: string,
  ex: Exercise,
): ResolvedAnswer | null {
  const f = step.frame;
  if (f.type === 'plan' || f.type === 'read' || f.type === 'recipe') {
    return { kind: 'method', frame: f.type };
  }

  const graphCtx = (
    inputs?: Record<string, { from: string; node: string }>,
  ): GraphCtx => ({
    ...graphBase(ctx),
    inputs: resolveInputs(ex, inputs, errors, where),
  });
  if (f.type === 'repair') {
    const stages: ResolvedStage[] = [];
    for (const st of f.stages) {
      if (st.type === 'line') {
        try {
          const graph = buildGraphFor(st.graph, graphCtx());
          stages.push({ graph, table: mutationsFor(graph) });
        } catch (e) {
          errors.push(`${where}: repair line: ${(e as Error).message}`);
          stages.push({});
        }
      } else if (st.type === 'list') {
        const balls = ballsOf(st.reds, st.blacks);
        stages.push({
          balls,
          groups: groupsOf(
            balls.map(b => b.id),
            st.k,
            st.contains,
          ),
        });
      } else {
        if (st.type === 'cards') {
          let graph: Graph | undefined;
          if (st.graph) {
            try {
              graph = buildGraphFor(st.graph, graphCtx());
            } catch (e) {
              errors.push(
                `${where}: repair cards graph: ${(e as Error).message}`,
              );
            }
          }
          for (const p of validateCards(
            st.evaluator,
            st.args,
            st.cards,
            graph,
          )) {
            errors.push(`${where}: repair cards: ${p}`);
          }
          stages.push(graph ? { graph } : {});
        } else {
          stages.push({});
        }
      }
    }
    return { kind: 'method', frame: 'repair', stages };
  }
  const own = f.type === 'similar' ? f.slot.graph : step.graph;
  if (!own) {
    errors.push(`${where}: a method frame needs a graph`);
    return null;
  }
  let graph: Graph;
  try {
    graph = buildGraphFor(own, graphCtx(step.inputs));
  } catch (e) {
    errors.push(`${where}: graph: ${(e as Error).message}`);
    return null;
  }
  for (const id of Object.keys(own.names ?? {})) {
    if (!graph.nodes.some(n => n.id === id)) {
      errors.push(`${where}: graph names: ${own.template} has no node ${id}`);
    }
  }
  const extra: ExtraCandidate[] = [];
  if (f.type === 'lines') {
    const call = templateOf(own.template)?.call?.(
      f.key,
      own.args,
      graphCtx(step.inputs),
    );
    for (const row of f.procedures ?? []) {
      if (!call) {
        errors.push(
          `${where}: the template has no engine call for the card ${f.key}`,
        );
        break;
      }
      const r = runProcedure(row.id, call, ctx);
      if (!r.ok) {
        errors.push(`${where}: procedure ${r.error}`);
        continue;
      }
      for (const value of r.value) {
        extra.push({ value, misconceptionId: row.misconceptionId });
      }
    }
    for (const w of f.wrongAnswers ?? []) {
      const v = parseNumeric(w.value);
      if (v.ok && w.misconceptionId !== undefined) {
        extra.push({ value: v.value, misconceptionId: w.misconceptionId });
      }
    }
  }
  if (f.type === 'cards') {
    for (const p of validateCards(f.evaluator, f.args, f.cards, graph)) {
      errors.push(`${where}: ${p}`);
    }
  }
  if (f.type === 'proof') {
    for (const p of proofIssues(f.spec, graph)) {
      errors.push(`${where}: proof ${p}`);
    }
  }
  return {
    kind: 'method',
    frame: f.type,
    graph,
    table: mutationsFor(graph),
    extra,
  };
}

/** Every group of k balls among `ids` (sorted ids), only those holding `contains` when given. */
function groupsOf(ids: string[], k: number, contains?: string): string[][] {
  const out: string[][] = [];
  const walk = (start: number, acc: string[]) => {
    if (acc.length === k) {
      if (contains === undefined || acc.includes(contains)) {
        out.push([...acc]);
      }
      return;
    }
    for (let i = start; i < ids.length; i++) {
      walk(i + 1, [...acc, ids[i]!]);
    }
  };
  walk(0, []);
  return out;
}

function resolveAnswer(
  step: AskedStep,
  answer: AnswerSpec | undefined,
  ctx: CallContext,
  errors: string[],
  where: string,
  exercise: Exercise,
): ResolvedAnswer | null {
  if (step.kind === 'mframe') {
    return resolveMethodFrame(step, ctx, errors, where, exercise);
  }
  if (step.kind === 'lines' || answer === undefined) {
    return step.kind === 'lines' ? resolveLines(step, errors, where) : null;
  }
  if (step.kind === 'choice' && answer.type === 'set') {
    const computed = runSetCall(answer.compute, ctx);
    if (!computed.ok) {
      errors.push(`${where}: ${computed.error}`);
      return null;
    }
    const key = computed.value.join(',');
    const matches = step.options.filter(
      o => o.set !== undefined && sortedSet(o.set).join(',') === key,
    );
    if (matches.length !== 1) {
      errors.push(
        `${where}: ${matches.length} options equal the engine set {${key}}`,
      );
      return null;
    }
    return { kind: 'option', optionId: matches[0]!.id };
  }
  if (step.kind === 'choice' && answer.type === 'parity') {
    let computed: ReturnType<typeof parity>;
    try {
      computed = parity(answer.fn);
    } catch (e) {
      errors.push(`${where}: ${(e as Error).message}`);
      return null;
    }
    const matches = step.options.filter(o => o.parity === computed);
    if (matches.length !== 1) {
      errors.push(
        `${where}: ${matches.length} options state the engine parity ${computed} of ${answer.fn}`,
      );
      return null;
    }
    return { kind: 'option', optionId: matches[0]!.id };
  }
  if (step.kind === 'choice' && answer.type === 'complement') {
    // C1: the option whose event holds exactly the draws outside `of`.
    if (!ctx.experiment) {
      errors.push(`${where}: a complement answer needs an urn`);
      return null;
    }
    const all = enumerateOutcomes(
      ctx.experiment.urn,
      ctx.experiment.draw,
      ctx.experiment.k,
    );
    const ids = (event: EventSpec) =>
      all
        .filter(o => satisfies(event, o))
        .map(o => o.id)
        .join(',');
    const target = all
      .filter(o => !satisfies(answer.of, o))
      .map(o => o.id)
      .join(',');
    const matches = step.options.filter(
      o => o.event !== undefined && ids(o.event) === target,
    );
    if (matches.length !== 1) {
      errors.push(
        `${where}: ${matches.length} options are the complement of the event`,
      );
      return null;
    }
    return { kind: 'option', optionId: matches[0]!.id };
  }
  if (step.kind === 'choice' && answer.type === 'option') {
    if (!step.options.some(o => o.id === answer.id)) {
      errors.push(`${where}: answer ${answer.id} is not an option`);
      return null;
    }
    return { kind: 'option', optionId: answer.id };
  }
  if (answer.type !== 'fraction') {
    errors.push(`${where}: answer type ${answer.type} is not supported yet`);
    return null;
  }
  const computed = runEngineCall(answer.compute, ctx);
  if (!computed.ok) {
    errors.push(`${where}: ${computed.error}`);
    return null;
  }
  if (step.kind === 'typed') {
    for (const w of step.wrongAnswers ?? []) {
      const v = parseNumeric(w.value);
      if (v.ok && equals(v.value, computed.value)) {
        errors.push(`${where}: wrong answer ${w.value} equals the answer`);
      }
    }
    return { kind: 'number', value: computed.value };
  }
  const matches = step.options.filter(o => {
    const v = o.value === undefined ? null : parseNumeric(o.value);
    return v?.ok === true && equals(v.value, computed.value);
  });
  if (matches.length !== 1) {
    errors.push(
      `${where}: ${
        matches.length
      } options equal the engine value ${fractionToPlain(computed.value)}`,
    );
    return null;
  }
  return { kind: 'option', optionId: matches[0]!.id };
}

/** The numeric value of a resolved answer (a typed value, or the chosen option's value). */
function numericAnswer(
  step: AskedStep,
  a: ResolvedAnswer | undefined,
): Fraction | undefined {
  if (a?.kind === 'number') {
    return a.value;
  }
  if (a?.kind === 'option' && step.kind === 'choice') {
    const raw = step.options.find(o => o.id === a.optionId)?.value;
    const v = raw === undefined ? null : parseNumeric(raw);
    return v?.ok ? v.value : undefined;
  }
  return undefined;
}

/**
 * C2: each typed step's procedure table, computed by the engine. "Earlier
 * results" are the numeric answers before the step in its part; for a
 * variant, those of the steps it is for, and their own answers.
 */
function resolveProcedures(
  ex: Exercise,
  ctx: CallContext,
  answers: Map<string, ResolvedAnswer>,
  errors: string[],
) {
  const earlier = new Map<string, Fraction[]>();
  const own = new Map<string, Fraction>();
  for (const q of ex.parts) {
    const seen: Fraction[] = [];
    for (const s of q.groups.flatMap(g => g.steps)) {
      if (!isAsked(s)) {
        continue;
      }
      const key = stepKey.main(q.id, s.id);
      earlier.set(key, [...seen]);
      const v = numericAnswer(s, answers.get(key));
      if (v) {
        own.set(key, v);
        seen.push(v);
      }
    }
  }
  for (const v of ex.variants) {
    earlier.set(
      stepKey.variant(v.id),
      v.forSteps.flatMap(f => [
        ...(earlier.get(f) ?? []),
        ...(own.has(f) ? [own.get(f)!] : []),
      ]),
    );
  }
  for (const { key, step, ctx: stepCtx } of askedSteps(ex)) {
    const a = answers.get(key);
    if (
      step.kind !== 'typed' ||
      !step.procedures ||
      a?.kind !== 'number' ||
      step.answer.type !== 'fraction'
    ) {
      continue;
    }
    const resolved: ResolvedProcedure[] = [];
    for (const row of step.procedures) {
      const r = runProcedure(
        row.id,
        step.answer.compute,
        stepCtx ?? ctx,
        earlier.get(key) ?? [],
      );
      if (!r.ok) {
        errors.push(`${key}: procedure ${r.error}`);
        continue;
      }
      if (r.value.some(v => equals(v, a.value))) {
        errors.push(
          `${key}: procedure ${row.id} gives the answer ${fractionToPlain(
            a.value,
          )}`,
        );
        continue;
      }
      resolved.push({
        id: row.id,
        misconceptionId: row.misconceptionId,
        values: r.value,
      });
    }
    answers.set(key, { ...a, procedures: resolved });
  }
}

/**
 * D2: a fresh variant (`afterReveal`) is a transfer on its own urn whose
 * answer cannot be guessed from a step it is for: not that step's answer,
 * not one of its known wrong values (authored or procedure values).
 */
function checkFreshVariants(
  ex: Exercise,
  answers: ReadonlyMap<string, ResolvedAnswer>,
  errors: string[],
) {
  const asked = new Map(askedSteps(ex).map(a => [a.key, a.step]));
  for (const v of ex.variants.filter(x => x.afterReveal)) {
    const key = stepKey.variant(v.id);
    if (v.kind !== 'transfer') {
      errors.push(`${key}: a fresh variant must be a transfer`);
    }
    if (v.experiment === undefined) {
      errors.push(`${key}: a fresh variant needs its own urn`);
    }
    const a = answers.get(key);
    if (a?.kind === 'option' && v.step.kind === 'choice') {
      checkFreshChoice(
        key,
        v.step,
        a.optionId,
        v.forSteps,
        asked,
        answers,
        errors,
      );
    }
    const value = freshValue(v.step, a);
    if (!value) {
      continue;
    }
    const plain = fractionToPlain(value);
    for (const parentKey of v.forSteps) {
      const p = answers.get(parentKey);
      const pv = asked.get(parentKey)
        ? freshValue(asked.get(parentKey)!, p)
        : undefined;
      if (!freshCandidateOk({ ...(pv && { answer: pv }) }, value).ok) {
        errors.push(
          `${key}: the answer ${plain} equals the answer of ${parentKey}`,
        );
      }
      const step = asked.get(parentKey);
      const wrong = [
        ...(step?.kind === 'typed' ? step.wrongAnswers ?? [] : []).flatMap(
          w => {
            const x = parseNumeric(w.value);
            return x.ok ? [x.value] : [];
          },
        ),
        ...(step?.kind === 'choice' ? step.options : [])
          .filter(o => p?.kind !== 'option' || o.id !== p.optionId)
          .flatMap(o => {
            const x = o.value === undefined ? null : parseNumeric(o.value);
            return x?.ok ? [x.value] : [];
          }),
        ...(p?.kind === 'number' ? p.procedures ?? [] : []).flatMap(
          x => x.values,
        ),
      ];
      if (!freshCandidateOk({ wrong }, value).ok) {
        errors.push(
          `${key}: the answer ${plain} equals a known wrong value of ${parentKey}`,
        );
      }
    }
  }
}

/** A step's numeric answer: a typed value, or the chosen option's value. */
function freshValue(
  step: AskedStep | Step,
  a: ResolvedAnswer | undefined,
): Fraction | undefined {
  if (a?.kind === 'number') {
    return a.value;
  }
  if (a?.kind === 'option' && step.kind === 'choice') {
    const raw = step.options.find(o => o.id === a.optionId)?.value;
    const x = raw === undefined ? null : parseNumeric(raw);
    return x?.ok ? x.value : undefined;
  }
  return undefined;
}

/** C1: a fresh choice's correct option must not repeat its parent's (same words). */
function checkFreshChoice(
  key: string,
  step: Extract<Step, { kind: 'choice' }>,
  optionId: string,
  forSteps: readonly string[],
  asked: ReadonlyMap<string, AskedStep>,
  answers: ReadonlyMap<string, ResolvedAnswer>,
  errors: string[],
) {
  const words = (o: { label?: unknown } | undefined) =>
    o?.label === undefined ? undefined : JSON.stringify(o.label);
  const mine = words(step.options.find(o => o.id === optionId));
  for (const parentKey of forSteps) {
    const parent = asked.get(parentKey);
    const pa = answers.get(parentKey);
    if (parent?.kind !== 'choice' || pa?.kind !== 'option') {
      continue;
    }
    const theirs = words(parent.options.find(o => o.id === pa.optionId));
    if (mine !== undefined && mine === theirs) {
      errors.push(
        `${key}: the correct option repeats the answer of ${parentKey}`,
      );
    }
  }
}

const sortedSet = (xs: readonly number[]) =>
  [...new Set(xs)].sort((a, b) => a - b);

/** `{-2 ; -1 ; 0 ; 2}` */
const setLatex = (xs: readonly number[]) =>
  `\\{${sortedSet(xs).join(' ; ')}\\}`;

/**
 * E3: a LawChart in content that gives its `law` must name it (`law.of`), so
 * the engine recomputes every row; a container's inner specs are checked too.
 */
function checkLawCharts(spec: ComponentSpec, where: string, errors: string[]) {
  const props = (spec.props ?? {}) as Record<string, unknown>;
  if (spec.component === 'LawChart') {
    const law = props.law as { of?: unknown } | undefined;
    if (law !== undefined && law.of === undefined) {
      errors.push(
        `${where}: a LawChart law in content needs law.of (checked by the engine)`,
      );
    }
  }
  for (const v of Object.values(props)) {
    if (
      v !== null &&
      typeof v === 'object' &&
      typeof (v as { component?: unknown }).component === 'string'
    ) {
      checkLawCharts(v as ComponentSpec, where, errors);
    }
  }
}

/** A tree's branches, every level: their ids and the method-graph nodes they name. */
function treeEdges(
  props: unknown,
): { id: string; node?: string | undefined }[] | null {
  type E = { id: string; node?: string; children?: E[] };
  const branches = (props as { branches?: E[] } | null)?.branches;
  const walk = (es: readonly E[]): E[] =>
    es.flatMap(e => [e, ...(e.children ? walk(e.children) : [])]);
  return Array.isArray(branches) ? walk(branches) : null;
}

/**
 * A question's own figure (src/hybrid/figure.ts): it renders on the
 * question's experiment; `sameAs` names another question with a figure of
 * its own; marks are keyed by the question's plan cards and name branches of
 * the tree; a branch's node is a node of the method graph of a question that
 * draws this figure (else its "?" would never fill).
 */
function checkPartFigures(
  ex: Exercise,
  answers: ReadonlyMap<string, ResolvedAnswer>,
  errors: string[],
) {
  const own = (id: string) => {
    const f = ex.parts.find(p => p.id === id)?.figure;
    return f && 'spec' in f ? f : undefined;
  };
  const nodesOf = (qid: string): string[] =>
    [...answers.entries()].flatMap(([key, a]) =>
      key.startsWith(`${qid}/`) &&
      a.kind === 'method' &&
      (a.frame === 'lines' || a.frame === 'cards')
        ? a.graph.nodes.map(n => n.id)
        : [],
    );
  for (const q of ex.parts) {
    const f = q.figure;
    if (!f) {
      continue;
    }
    const where = `${q.id}: figure`;
    const ownerId = 'sameAs' in f ? f.sameAs : q.id;
    const owner = own(ownerId);
    if ('sameAs' in f && (f.sameAs === q.id || !owner)) {
      errors.push(
        `${where}: sameAs ${f.sameAs} must name another question with a figure of its own`,
      );
      continue;
    }
    if (!owner) {
      continue;
    }
    const r = resolveSpec(owner.spec, partContext(ex, q).experiment);
    if (!r.ok) {
      if (ownerId === q.id) {
        errors.push(`${where}: ${owner.spec.component} ${r.reason} (${r.detail})`);
      }
      continue;
    }
    const edges = treeEdges(r.props);
    const ids = new Set((edges ?? []).map(e => e.id));
    const keys = new Set(
      q.groups.flatMap(g =>
        g.steps.flatMap(s =>
          s.kind === 'mframe' && s.frame.type === 'plan'
            ? s.frame.cards.map(c => c.key)
            : [],
        ),
      ),
    );
    for (const [key, marked] of Object.entries(f.marks)) {
      if (!keys.has(key)) {
        errors.push(`${where}: marks.${key} is not a plan card of ${q.id}`);
      }
      for (const id of marked) {
        if (edges && !ids.has(id)) {
          errors.push(`${where}: marks.${key} names no branch ${id}`);
        }
      }
    }
    if (ownerId === q.id && edges) {
      const family = ex.parts.filter(
        p =>
          p.id === q.id ||
          (p.figure !== undefined &&
            'sameAs' in p.figure &&
            p.figure.sameAs === q.id),
      );
      const nodes = new Set(family.flatMap(p => nodesOf(p.id)));
      for (const e of edges) {
        if (e.node !== undefined && !nodes.has(e.node)) {
          errors.push(
            `${where}: branch ${e.id} names node ${e.node}, a node of no question that draws this figure`,
          );
        }
      }
    }
  }
}

/** Every component spec must render: registered name, props valid for this exercise. */
function checkComponents(
  ex: Exercise,
  ctx: CallContext,
  misconceptionIds: ReadonlySet<string>,
  errors: string[],
) {
  const checkOn =
    (experiment: CallContext['experiment']) =>
    (spec: ComponentSpec, where: string) => {
      checkLawCharts(spec, where, errors);
      const r = resolveSpec(spec, experiment);
      if (!r.ok) {
        errors.push(`${where}: ${spec.component} ${r.reason} (${r.detail})`);
      }
      return r.ok ? componentKind(spec) : undefined;
    };
  // The figure printed beside the statement, and a similar question's own.
  if (ex.figure) {
    checkOn(ctx.experiment)(ex.figure.spec, 'figure');
  }
  for (const q of ex.parts) {
    // A question's components are drawn on its own experiment.
    const check = checkOn(partContext(ex, q).experiment);
    const steps = q.groups.flatMap(g => g.steps);
    // A method's pictures under a known mistake (F1), once per method.
    const pictured = new Set<string>();
    for (const s of steps) {
      if (s.kind !== 'mframe' || !s.mistakePictures) {
        continue;
      }
      const method = s.methodId ?? s.id;
      if (pictured.has(method)) {
        continue;
      }
      pictured.add(method);
      for (const pic of s.mistakePictures) {
        const where = `${q.id}/${method}: mistake picture ${pic.on}`;
        const bare = pic.on.replace(/^mut\./, '');
        if (
          !misconceptionIds.has(bare) &&
          !misconceptionIds.has(`mut.${bare}`)
        ) {
          errors.push(`${where}: unknown mistake`);
        }
        if (check(pic.component, where) === 'task') {
          errors.push(`${where}: a picture, not a task component`);
        }
      }
    }
    for (const s of steps) {
      if (s.kind === 'mframe' && s.frame.type === 'similar') {
        const figure = s.frame.slot.figure;
        if (figure) {
          check(figure.spec, `${stepKey.main(q.id, s.id)}: figure`);
        }
      }
      if (s.kind === 'typed') {
        const keypad = keypadFor(s);
        for (const w of s.wrongAnswers ?? []) {
          if (!typeableOn(w.value, keypad)) {
            errors.push(
              `${stepKey.main(q.id, s.id)}: wrong answer ${
                w.value
              } cannot be typed on the ${keypad} keypad`,
            );
          }
        }
      }
    }
    for (const s of steps) {
      if (s.kind !== 'component') {
        continue;
      }
      const where = stepKey.main(q.id, s.id);
      if (s.fillsLaw !== undefined) {
        checkFillsLaw(s, steps, where, errors);
      }
      if (check(s.component, where) !== 'task') {
        if (s.optional || s.hints || s.fillsLaw !== undefined) {
          errors.push(
            `${where}: optional/hints/fillsLaw need a task component`,
          );
        }
        continue;
      }
      if ((s.hints ?? []).length === 0) {
        errors.push(`${where}: task components need at least one hint`);
      }
      for (const d of s.diagnoses ?? []) {
        if (!misconceptionIds.has(d.misconceptionId)) {
          errors.push(`${where}: unknown misconception ${d.misconceptionId}`);
        }
      }
    }
  }
  for (const d of ex.deepDives) {
    checkDeepDive(ex, d, misconceptionIds, errors);
  }
  for (const v of ex.variants) {
    const where = stepKey.variant(v.id);
    const vctx = variantContext(ex, v);
    const checkIn = (spec: ComponentSpec, at: string) => {
      checkLawCharts(spec, at, errors);
      const r = resolveSpec(spec, vctx.experiment);
      if (!r.ok) {
        errors.push(`${at}: ${spec.component} ${r.reason} (${r.detail})`);
      }
      return r.ok ? componentKind(spec) : undefined;
    };
    for (const b of v.intro) {
      if (b.type === 'component' && checkIn(b.spec, where) === 'task') {
        errors.push(`${where}: task components are not supported in intros`);
      }
    }
    const s = v.step;
    if (s.kind === 'component') {
      if (checkIn(s.component, where) !== 'task') {
        errors.push(`${where}: a variant step must be a task component`);
      } else if ((s.hints ?? []).length === 0) {
        errors.push(`${where}: task components need at least one hint`);
      }
      if (s.fillsLaw !== undefined || s.optional) {
        errors.push(`${where}: variants cannot fill the law or be optional`);
      }
      for (const d of s.diagnoses ?? []) {
        if (!misconceptionIds.has(d.misconceptionId)) {
          errors.push(`${where}: unknown misconception ${d.misconceptionId}`);
        }
      }
    }
  }
}

const richChars = (r: Rich): number =>
  (r.ar ?? []).reduce(
    (n, run) => n + ('ar' in run ? run.ar.length : run.fr.length),
    0,
  ) + (r.fr?.length ?? 0);

/**
 * A deep dive: components valid with its urn; tasks only as the mini question
 * (with a hint ladder, so reveal can end it); at most one interactive
 * component, after 1-2 short text / math blocks.
 */
function checkDeepDive(
  ex: Exercise,
  d: Exercise['deepDives'][number],
  misconceptionIds: ReadonlySet<string>,
  errors: string[],
) {
  const where = `dd:${d.id}`;
  const ctx = deepDiveContext(ex, d);
  const check = (spec: ComponentSpec, at: string) => {
    checkLawCharts(spec, at, errors);
    const r = resolveSpec(spec, ctx.experiment);
    if (!r.ok) {
      errors.push(`${at}: ${spec.component} ${r.reason} (${r.detail})`);
    }
    return r.ok ? componentKind(spec) : undefined;
  };
  const inBlocks = (blocks: readonly Block[]) => {
    for (const b of blocks) {
      if (
        b.type === 'component' &&
        check(b.spec, `${where}/${b.blockId}`) === 'task'
      ) {
        errors.push(
          `${where}/${b.blockId}: a task in a deep dive must be its mini question`,
        );
      } else if (b.type === 'deep_dive') {
        inBlocks(b.blocks);
      }
    }
  };
  inBlocks(d.blocks);
  const mini = d.mini;
  if (mini?.kind === 'component') {
    if (check(mini.component, `${where}/mini`) !== 'task') {
      errors.push(`${where}: a component mini question must be a task`);
    }
    if ((mini.hints ?? []).length === 0) {
      errors.push(`${where}: task components need at least one hint`);
    }
    if (mini.fillsLaw !== undefined || mini.optional) {
      errors.push(
        `${where}: a mini question cannot fill the law or be optional`,
      );
    }
    for (const x of mini.diagnoses ?? []) {
      if (!misconceptionIds.has(x.misconceptionId)) {
        errors.push(`${where}: unknown misconception ${x.misconceptionId}`);
      }
    }
  }
  const componentAt = d.blocks.findIndex(b => b.type === 'component');
  const count =
    d.blocks.filter(b => b.type === 'component').length +
    (mini?.kind === 'component' ? 1 : 0);
  if (count > 1) {
    errors.push(`${where}: at most one interactive component per deep dive`);
  }
  if (count === 1) {
    const before = componentAt >= 0 ? d.blocks.slice(0, componentAt) : d.blocks;
    const textual = before.every(
      b => b.type === 'tutor_text' || b.type === 'math',
    );
    const chars = before.reduce(
      (n, b) => n + (b.type === 'tutor_text' ? richChars(b.text) : 0),
      0,
    );
    if (
      !textual ||
      before.length < 1 ||
      before.length > DEEP_DIVE_TEXT_BLOCKS_MAX ||
      chars > DEEP_DIVE_TEXT_CHARS_MAX
    ) {
      errors.push(
        `${where}: the component needs 1-${DEEP_DIVE_TEXT_BLOCKS_MAX} short text blocks before it (max ${DEEP_DIVE_TEXT_CHARS_MAX} characters)`,
      );
    }
  }
}

/** An EventPicker for `value_eq(v)` fills cell v of an earlier progressive LawBuilder with the same valueFn. */
function checkFillsLaw(
  s: TaskStep,
  steps: readonly Step[],
  where: string,
  errors: string[],
) {
  const target = steps.find(
    t => t.kind === 'component' && t.blockId === s.fillsLaw,
  );
  const props = s.component.props as Record<string, unknown>;
  const event = props.event as
    | { id?: string; args?: { valueFn?: unknown } }
    | undefined;
  const pickerFn = event?.args?.valueFn ?? props.valueFn;
  const ok =
    s.component.component === 'EventPicker' &&
    event?.id === 'value_eq' &&
    target?.kind === 'component' &&
    target.component.component === 'LawBuilder' &&
    target.component.props.mode === 'progressive' &&
    JSON.stringify(target.component.props.valueFn) ===
      JSON.stringify(pickerFn) &&
    steps.indexOf(target) < steps.indexOf(s);
  if (!ok) {
    errors.push(
      `${where}: fillsLaw needs a value_eq EventPicker and an earlier progressive LawBuilder with the same valueFn`,
    );
  }
}

export function loadExercise(
  rawExercise: unknown,
  rawMisconceptions: unknown = [],
): LoadResult {
  const errors: string[] = [];
  const lib = MisconceptionLibrarySchema.safeParse(rawMisconceptions);
  if (!lib.success) {
    return {
      ok: false,
      errors: lib.error.issues.map(
        i => `misconceptions ${i.path.join('.')}: ${i.message}`,
      ),
    };
  }
  const parsed = ExerciseSchema.safeParse(rawExercise);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
    };
  }
  // The warm-up: every answer read by the engine, links and skills that exist.
  if (parsed.data.warmup) {
    const issues = warmupIssues(parsed.data.warmup);
    if (issues.length > 0) {
      return { ok: false, errors: issues };
    }
  }
  // A `method` block becomes ordinary steps (plan, read, lines frames) and
  // brings the shared `mut.*` misconception library with it.
  const expanded = expandMethodSteps(parsed.data);
  if (expanded.errors.length > 0) {
    return { ok: false, errors: expanded.errors };
  }
  const first = { data: expanded.exercise };
  const usesMethod = expanded.exercise !== parsed.data;
  if (usesMethod) {
    const shared = MisconceptionLibrarySchema.parse(mutationLibrary());
    const have = new Set(lib.data.map(m => m.id));
    lib.data.push(...shared.filter(m => !have.has(m.id)));
  }
  const ctx: CallContext = first.data.experiment
    ? { experiment: first.data.experiment }
    : {};

  // Named values are about the exercise experiment: a variant with its own urn computes its own.
  for (const v of [...first.data.variants, ...first.data.deepDives]) {
    if (v.experiment) {
      forEachString(v, str => {
        if (str.includes('\\val')) {
          errors.push(
            `${
              'kind' in v ? stepKey.variant(v.id) : stepKey.mini(v.id)
            }: \\val is not allowed with its own experiment`,
          );
        }
      });
    }
  }

  // 1. Named values.
  const values = new Map<string, Fraction>();
  for (const [id, call] of Object.entries(first.data.values ?? {})) {
    // A value names the experiment it is about (a bureau, a comité), else the exercise's.
    const r = runEngineCall(
      { fn: call.fn, args: call.args },
      namedContext(first.data, call.experiment),
    );
    if (r.ok) {
      values.set(id, r.value);
    } else {
      errors.push(`values.${id}: ${r.error}`);
    }
  }

  // 2. Substitute \val{id}, then fill numeric option labels.
  const substituted = mapStrings(first.data, (s, key) => {
    if (!s.includes('\\val')) {
      return s;
    }
    return s.replace(VAL, (whole, id: string) => {
      const v = values.get(id);
      if (!v) {
        errors.push(`unknown value \\val{${id}}`);
        return whole;
      }
      return key !== undefined && MATH_KEYS.has(key)
        ? fractionToLatex(v)
        : fractionToPlain(v);
    });
  }) as Exercise;
  for (const { step } of askedSteps(substituted)) {
    if (step.kind !== 'choice') {
      continue;
    }
    for (const o of step.options) {
      if (o.label === undefined && o.value !== undefined) {
        const v = parseNumeric(o.value);
        if (v.ok) {
          o.label = { math: fractionToLatex(v.value) };
        }
      } else if (o.label === undefined && o.set !== undefined) {
        o.label = { math: setLatex(o.set) };
      }
    }
  }
  const second = ExerciseSchema.safeParse(substituted);
  if (!second.success) {
    errors.push(
      ...second.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
    );
    return { ok: false, errors };
  }
  const exercise = second.data;

  // 3. Answers, misconception references.
  const misconceptionIds = new Set(lib.data.map(m => m.id));
  const answers = new Map<string, ResolvedAnswer>();
  for (const { key, step, ctx: stepCtx } of askedSteps(exercise)) {
    const resolved = resolveAnswer(
      step,
      'answer' in step ? step.answer : undefined,
      stepCtx ?? ctx,
      errors,
      key,
      exercise,
    );
    if (resolved) {
      answers.set(key, resolved);
    }
    const refs = [
      ...(step.kind === 'choice'
        ? step.options
        : step.kind === 'lines'
        ? step.knownWrong
        : step.kind === 'mframe'
        ? step.frame.type === 'lines'
          ? [
              ...(step.frame.wrongAnswers ?? []),
              ...(step.frame.procedures ?? []),
            ]
          : step.frame.type === 'cards'
          ? step.frame.cards
          : step.frame.type === 'repair'
          ? step.frame.stages.flatMap(st =>
              st.type === 'cards' ? st.cards : [],
            )
          : step.frame.type === 'proof'
          ? misconceptionsOf(step.frame.spec).map(misconceptionId => ({
              misconceptionId,
            }))
          : []
        : [...(step.wrongAnswers ?? []), ...(step.procedures ?? [])]),
    ]
      .map(o => o.misconceptionId)
      .filter((id): id is string => id !== undefined);
    for (const id of refs) {
      if (!misconceptionIds.has(id)) {
        errors.push(`${key}: unknown misconception ${id}`);
      }
    }
    if (
      step.deepDiveId !== undefined &&
      !exercise.deepDives.some(d => d.id === step.deepDiveId)
    ) {
      errors.push(`${key}: unknown deep dive ${step.deepDiveId}`);
    }
    if ('link' in step && step.link) {
      if (!values.has(step.link.resultRef)) {
        errors.push(`${key}: link uses unknown value ${step.link.resultRef}`);
      }
      if (step.link.text.math !== undefined) {
        errors.push(
          `${key}: link text has math (the value comes from the engine)`,
        );
      }
    }
    if ('check' in step && step.check && !values.has(step.check.known)) {
      errors.push(
        `${key}: numeric check uses unknown value ${step.check.known}`,
      );
    }
    const ungraded =
      step.kind === 'mframe' &&
      (step.frame.type === 'similar' ||
        step.frame.type === 'recipe' ||
        // a script frame on the route (an after-answer picture) has nothing to hide
        (step.frame.type === 'repair' && step.group !== undefined));
    if (!ungraded && (step.hints ?? []).length === 0) {
      // Rule 6: the answer can only be revealed at the end of a ladder (a similar
      // question and the recipe are not graded: no help, no answer to hide).
      errors.push(`${key}: asked steps need at least one hint`);
    }
  }

  resolveProcedures(exercise, ctx, answers, errors);
  checkFreshVariants(exercise, answers, errors);
  checkComponents(exercise, ctx, misconceptionIds, errors);
  checkPartFigures(exercise, answers, errors);

  // 4. Every formula renders natively, and nothing is left unresolved.
  forEachString(exercise, (s, key) => {
    if (s.includes('\\val')) {
      errors.push(`unresolved \\val in "${s}"`);
    }
    if (key !== undefined && MATH_KEYS.has(key)) {
      try {
        // A write-up line's blanks (`\\his{node}`) are drawn as dots until he fills them.
        parseLatexSubset(s.replace(HIS_BLANK, '\\ldots'));
      } catch (e) {
        errors.push(`formula "${s}": ${(e as Error).message}`);
      }
    }
  });

  return errors.length > 0
    ? { ok: false, errors }
    : {
        ok: true,
        loaded: {
          exercise,
          answers,
          misconceptionIds,
          misconceptions: new Map(lib.data.map(m => [m.id, m])),
          values,
        },
      };
}

/**
 * A proof chain's references (C1): each line step names a plan card with a
 * main line node in the block's graph, and each reason card exists in the
 * C22 library.
 */
function proofIssues(spec: ProofSpec, graph: Graph): string[] {
  const issues: string[] = [];
  for (const st of stepsOf(spec)) {
    const claim = st.claim;
    if (
      claim.kind === 'line' &&
      !graph.nodes.some(n => n.planCard === claim.card && n.main)
    ) {
      issues.push(`step ${st.id}: no main node on the card ${claim.card}`);
    }
    const refs = [
      ...(st.reasons?.sets.flat() ?? []),
      ...(st.reasons?.distractors.map(d => d.ref) ?? []),
    ];
    for (const r of refs) {
      if (kindOfReason(r) === 'theorem' && !reasonById(r)) {
        issues.push(`step ${st.id}: unknown reason ${r}`);
      }
    }
    // Pack G1: a geometry card accepted here must be bound to the figure.
    for (const p of geoProofIssues(graph, st.reasons?.sets.flat() ?? [])) {
      issues.push(`step ${st.id}: ${p}`);
    }
  }
  return issues;
}
