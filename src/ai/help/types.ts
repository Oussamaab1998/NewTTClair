/**
 * «Demande au prof» under a help level (D110, docs/AI_HELP_PLAN.md): when the
 * prepared level he just read was not enough, «Un autre exemple» or
 * «Explique autrement» asks the AI for one more help on the same step, with
 * his errors and his warm-up in view. One stateless checked call per press;
 * the answer gives and never asks, and never holds a value of his question
 * he has not found.
 */
import type { ComponentSpec } from '../../components/contract';
import type { ExplanationKind } from '../../content/help/schema';
import type { TeacherBlock, TeacherContext } from '../teacher/types';
import type { HelpKind, HelpLevel, HelpModel } from './route';

export type { HelpKind, HelpLevel, HelpModel } from './route';

/** What an answer card draws: Arabic runs, a French line, a formula. */
export type HelpBlock = TeacherBlock;

/** A component the answer may show, as the model is told about it. */
export interface MenuEntry {
  name: string;
  /** One line: when it helps. */
  when: string;
  /** Its props, compact (null: listed by name; ask component_schema). */
  props: string | null;
}

export interface HelpRequest {
  kind: HelpKind;
  level: HelpLevel;
  /** 1 for the first press on this level of this step. */
  press: number;
  /** The exercise, the step he is on, his lines and the values he has not found. */
  context: TeacherContext;
  /** The help level he just read, as plain text (model-facing). */
  levelText: string;
  /** His tries on this step: wrong lines, «Je ne sais pas» presses. */
  tries: string;
  /** What earlier presses on this step answered (plain text), oldest first. */
  earlier: string[];
  /**
   * A prepared question he read and its answer (D111), when he pressed
   * «Explique autrement» under it ('' otherwise).
   */
  about: string;
  /** The profile digest: his year, skills, the warm-up of this exercise. */
  profile: string;
  /** «Mes erreurs» on the question's skills ('' when none). */
  errors: string;
  /** The components the answer may show (empty: text only). */
  menu: MenuEntry[];
  /** Chosen by the route (src/ai/help/route.ts): Sonnet. */
  model: HelpModel;
  /** His explanations' language (D114); absent: derja. */
  language?: 'ar' | 'fr';
  /**
   * «Explique autrement» starts with the kind that helps him (D125): his
   * choice, his lead, or his warm-up answer; absent: nothing known yet.
   */
  startWith?: ExplanationKind;
}

export interface HelpAnswer {
  blocks: HelpBlock[];
  /** At most one component, resolved and checked (null: none). */
  component: ComponentSpec | null;
  /** The model whose answer passed. */
  model: HelpModel;
  source: 'ai' | 'canned';
  costUsd: number;
  /** Answers refused by the checks before this one. */
  refusals: number;
  ms: number;
}

export type HelpFailure =
  /** The month or the day is spent: no call. */
  | 'spent'
  /** No answer passed the checks. */
  | 'refused'
  /** No answer came (no connection, a timeout, a provider error). */
  | 'offline'
  /** He pressed «Annuler». */
  | 'cancelled';

export type HelpResult =
  | { ok: true; answer: HelpAnswer }
  | { ok: false; reason: HelpFailure; costUsd: number; refusals: number };

/** The help AI: never throws; a result for every press. */
export type HelpAi = (
  req: HelpRequest,
  signal?: AbortSignal,
) => Promise<HelpResult>;
