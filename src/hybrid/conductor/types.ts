/**
 * The hybrid conductor's state and outputs (plan v2 A2). The state is plain
 * JSON (resumable, stored with the question); the engine moves it, never the
 * AI. Each act returns a prepared reply that is always shown when no AI move
 * replaces it, and the tier that should answer: instant (no call), light
 * (Haiku) or deep (Sonnet).
 */
import type { SessionState } from '../../ai/session/state';
import type { Rich } from '../../content/schema';
import type { ReplyPart } from '../../method/replies';
import type { Carried, TourProgress } from '../tour/tour';
import type { ProofSpec } from '../../proof/schema';
import type { ProofOutcome, ProofState } from '../../proof/state';

export type Tier = 'instant' | 'light' | 'deep';

/** Why an act gets the reply it gets (the dry run and the dev overlay print it). */
export const INSTANT_REASONS = [
  'plan_ok',
  'plan_wrong',
  'plan_shown',
  'read_ok',
  'read_wrong',
  'unreadable',
  'readback',
  'credit',
  'line_note',
  'slip_first',
  'hint',
  'pick_ok',
  'pick_wrong',
  'stage',
  'recipe',
  // A recipe holding a sentence that does not belong: named, the step stays.
  'recipe_wrong',
  'similar_line',
  'similar_review',
  'not_now',
  // The question trip (src/hybrid/tour): «نبداو».
  'tour_done',
  // Back from a small case to the question.
  'case_back',
  // A small box or tree finished: the case closes, the prepared bridge to the question (bridge.ts).
  'case_done',
  // A prepared small case opened on a second «ما نعرفش», before any AI call (S1).
  'case_open',
  // A line on a small tree the engine can answer by itself: right so far, or a known slip.
  'case_note',
  // «ما نعرفش» on a step with a help ladder (src/content/help): the next level, no AI call.
  'ladder',
  // After the third level: the step's solution («ورّيني الحل الكامل»).
  'reveal',
  // «نكتب الحل وحدي» (write it alone): the sheet opens, from the paper or from a step.
  'solo_start',
  // A line on the solo sheet: it finishes a step, is right on the way, or is not right.
  'solo_credit',
  'solo_note',
  'solo_wrong',
  // A sentence chosen for a part of the copy (D100): right (the part is written), or not.
  'solo_pick',
  'solo_pick_wrong',
  // «نكمّلو خطوة بخطوة» after «تعطّلت؟»: the steps go on from the first one not done.
  'handoff',
  // A proof chain (C1): a slot right, wrong, «vrai, mais pas assez», or the whole proof done.
  'proof_ok',
  'proof_wrong',
  'proof_not_enough',
  'proof_done',
  // A proof on the solo sheet: an act kept unjudged, then « Vérifier ma preuve » right or a weak slot.
  'solo_proof',
  'solo_proof_ok',
  'solo_proof_weak',
] as const;
export const LIGHT_REASONS = [
  'free_text',
  'case_line',
  'slip_no_reply',
  'slip_again',
  'pick_again',
  'component_result',
  'similar_other',
] as const;
export const DEEP_REASONS = [
  'undiagnosed',
  'stuck_again',
  'claim',
  'slip_third',
] as const;

export type InstantReason = (typeof INSTANT_REASONS)[number];
export type LightReason = (typeof LIGHT_REASONS)[number];
export type DeepReason = (typeof DEEP_REASONS)[number];
export type Reason = InstantReason | LightReason | DeepReason;

export const tierOf = (r: Reason): Tier =>
  (LIGHT_REASONS as readonly string[]).includes(r)
    ? 'light'
    : (DEEP_REASONS as readonly string[]).includes(r)
    ? 'deep'
    : 'instant';

/** What happened on the frame he is on now (reset when the route moves). */
export interface FrameProgress {
  /** Wrong answers (plan, word, line, pick). */
  attempts: number;
  dontKnows: number;
  /** Content hints given (the ladder; at most 2, the third is excluded). */
  hints: number;
  /** Times each known slip was seen on this frame. */
  slips: Record<string, number>;
  /** Slips whose prepared explanation was shown already. */
  shown: string[];
  /** A similar question's lines, reviewed on submit. */
  lines: string[];
  /** A repair frame's stage, and list failures inside it. */
  stage: number;
  listFails: number;
  /** Small tree examples whose own hint was given (each gives it once); absent: none. */
  caseHints?: string[];
  /** The help ladder's level he opened on this step (1 to 3); absent: none. */
  ladder?: number;
}

/**
 * He writes the question alone, like in the exam (student test 2026-11-18):
 * every line is judged against all the line steps not done yet. `from`: the
 * route index he started from (steps before it are done); `done`: the line
 * steps his solo lines finished, and the picks of the copy he chose right
 * (D100), in any order. `on` false: he handed over to the steps (they skip
 * `done`).
 */
export interface SoloProgress {
  on: boolean;
  from: number;
  done: string[];
}

export interface ConductorState {
  v: 1;
  exerciseId: string;
  questionId: string;
  /** Method frame ids in his order (head, his cards, tail). */
  route: string[];
  at: number;
  progress: FrameProgress;
  planOrder: string[] | null;
  /** What tapped words established ({ order: 'unordered' }). */
  facts: Record<string, unknown>;
  /** Cards he picked right, by frame id. */
  picks: Record<string, string>;
  /** His credited line by main-graph node (card evaluators test formulas on them). */
  nodeLines: Record<string, string>;
  /** The evidence store shared with the AI side (his lines L1.., credits, known values). */
  session: SessionState;
  turn: number;
  done: boolean;
  /**
   * The small case he is on (an AI move put him there, or a prepared tree
   * example opened on a second «ما نعرفش»): his lines are judged there
   * first, and on the question when the case does not read them. Closed by
   * «نرجعو للسؤال», a line the question credits, or a finished box or tree.
   */
  onCase: string | null;
  /** The question trip (null: none authored); its map is his road. */
  tour: TourProgress | null;
  /** His results of earlier questions, by "question/node" (from the records). */
  carried: Carried;
  /** Written alone (absent or null: never; resumes older than 2026-11-18 have none). */
  solo?: SoloProgress | null;
  /** Proof chains (C1) by frame id: his state and the last outcome; absent: none yet. */
  proofs?: Record<string, ProofRecord>;
}

/** A proof chain's state on the board, and what his last act gave. */
export interface ProofRecord {
  state: ProofState;
  last: ProofOutcome | null;
}

export interface ActOut {
  tier: Tier;
  reason: Reason;
  /** The prepared reply: shown at once, or when the AI move fails or is not allowed. */
  reply: ReplyPart[];
  /** The engine moved the route forward (only a credit, a right pick or a done stage does). */
  advanced: boolean;
  /** The prepared reply ends with the next hint: it counts only if shown (applyFallback). */
  hintPending?: true;
  /** An ambiguous division: he says how he meant it before the line is judged. */
  readback?: { literal: string; grouped: string };
}

/**
 * A part of « Ma copie » (D100), in the copy's order: a sentence he chooses
 * (a pick of the copy), or the calculation (every line step of the question,
 * one worksheet). A sentence after the calculation opens when the line steps
 * before it are done.
 */
export type SoloPart =
  | {
      kind: 'sentence';
      frameId: string;
      /** The part's French name (L'ensemble, La conclusion). */
      title: string;
      status: 'open' | 'locked' | 'done';
      options: { id: string; copy: string }[];
      /** The sentence he chose right, as written on the copy (null: not yet). */
      written: string | null;
    }
  | {
      kind: 'proof';
      frameId: string;
      title: string;
      status: 'open' | 'locked' | 'done';
      spec: ProofSpec;
      /** His proof so far; `last` is set by « Vérifier ma preuve » only. */
      record: ProofRecord;
      /** His proof as the copy writes it, once it is right (null: not yet). */
      written: string[] | null;
    }
  | {
      kind: 'calc';
      steps: string[];
      status: 'open' | 'done';
      /** His lines that count, step by step (a line with x keeps its way). */
      lines: string[];
    };

/** What the screen shows for the frame he is on. */
export interface FrameView {
  frameId: string;
  type: 'plan' | 'read' | 'lines' | 'cards' | 'recipe' | 'similar' | 'repair' | 'proof';
  prompt: Rich | null;
  header: { now: Rich; why: Rich; next: Rich } | null;
  hintsLeft: number;
  /** The help ladder's level shown (0: none yet); null: the step has no ladder (old hints). */
  ladder: number | null;
  /** On a proof frame: its spec, his state (line steps filled from his credited lines) and the last outcome. */
  proof?: { spec: ProofSpec; record: ProofRecord };
}
