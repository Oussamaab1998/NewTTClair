/**
 * The help of an exercise (student test 2026-11-18, docs/STUDENT_TEST_PLAN.md):
 * - `ladders`: for every step of a question where he writes a line or picks
 *   a card, the three levels «ما نعرفش» opens, one per press. Each level
 *   GIVES something and never asks: (1) the idea, (2) a small example solved
 *   in front of him, (3) the method on the exercise's own numbers, with a
 *   line to fill. After the third level, «ورّيني الحل الكامل» shows the
 *   step's solution (the conductor's methodRevealRich).
 * - `glossary`: the symbols and the paper's French words he can long-press
 *   to ask the teacher «شنوّة معناها؟»; an entry answers at once, free.
 *
 * Every text is darija with French maths terms in `fr` runs, digits and
 * formulas in `math` (RichSchema refuses them inside Arabic runs). No text
 * ends with a question: the levels give, the step's own input is where he
 * acts. All `reviewed: false` until a Tunisian teacher reads them.
 */
import { z } from 'zod';

import { ComponentSpecSchema } from '../../components/contract';
import { RichSchema } from '../schema';

const Id = z.string().regex(/^[A-Za-z0-9_.-]+$/);
const Latex = z.string().min(1);

/** One symbol and what it says in the story («A»: «يقرا في النادي»). */
export const LegendRowSchema = z.strictObject({
  math: Latex,
  text: RichSchema,
});

/** Level 1: the idea of the step, in words, with the symbols it uses. */
export const IdeaSchema = z.strictObject({
  /** One to three short paragraphs. */
  text: z.array(RichSchema).min(1).max(3),
  /** The symbols of the step, one row each (p(A∩F): A, ∩, F). */
  legend: z.array(LegendRowSchema).max(4).optional(),
});

/** One solved line of the small example: a short sentence, then the line. */
export const ExampleLineSchema = z.strictObject({
  say: RichSchema.optional(),
  /** Left to right; a numeric equality must be true (help.test.ts checks it). */
  math: Latex,
});

/**
 * Level 2: a small example solved in front of him, with numbers of its own
 * (never a value of the exercise he has not found), then the rule it shows
 * and the bridge back to the exercise.
 */
export const ExampleSchema = z.strictObject({
  /** The situation, one or two sentences. */
  story: z.array(RichSchema).min(1).max(2),
  legend: z.array(LegendRowSchema).max(4).optional(),
  /** A picture drawn read-only (a ProbabilityTree with counts); optional. */
  figure: ComponentSpecSchema.optional(),
  lines: z.array(ExampleLineSchema).min(1).max(4),
  /** What the example shows, highlighted («نضربو الفرع الأوّل في الثاني»). */
  rule: RichSchema,
  /** Back to the exercise («توّا نفس الشي في الشجرة متاعنا»). */
  bridge: RichSchema,
});

/**
 * Level 3's line to fill (a step where he writes a line): the slots go into
 * `template` in order and the line is judged like any line he types.
 */
export const FillSchema = z.strictObject({
  /** LaTeX shown before the slots, not part of his line (p(A \cap F) =). */
  lead: Latex.optional(),
  /** His line with `{}` for each slot, as the board reads lines: `{}*{}={}`. */
  template: z.string().min(3).regex(/\{\}/),
  /** Values he can drop into a slot (any slot can also be typed). */
  chips: z.array(z.string().min(1)).min(1).max(6),
  /** The right value of each slot (tests only, never shown). */
  answer: z.array(z.string().min(1)).min(1),
});

/** Level 3: the method on the exercise's numbers. */
export const MethodSchema = z.strictObject({
  text: z.array(RichSchema).min(1).max(3),
  /** The general formula, left to right (p(A \cap F) = p(A) \times p(F/A)). */
  formula: Latex.optional(),
  /** Steps where he writes a line: the line to fill. Card steps: none (the cards are his answer). */
  fill: FillSchema.optional(),
});

/**
 * «Des questions ?» (D111, docs/HELP_QUESTIONS_PLAN.md): a question a medium
 * student has on this step, in his derja, with its PREPARED answer, shown at
 * once when he taps it. The answer gives and never asks, like the levels;
 * an example in it has numbers of its own (never a value of the question).
 */
export const HelpQuestionSchema = z.strictObject({
  /** Unique in its step (q1, q2, q3). */
  id: Id,
  /** The known mistake it answers (a misconception id of the exercise), when it answers one. */
  misconception: Id.optional(),
  /** His question: one sentence, ending with «؟». */
  ask: RichSchema,
  answer: z.strictObject({
    /** One to three short paragraphs. */
    text: z.array(RichSchema).min(1).max(3),
    /** Solved lines (an example of its own), drawn like level 2's. */
    lines: z.array(ExampleLineSchema).max(4).optional(),
    /** The sentence that ties it back to his step. */
    after: RichSchema.optional(),
  }),
});
export type HelpQuestion = z.infer<typeof HelpQuestionSchema>;

/** A step's questions: exactly three (D111). */
export const QUESTIONS_PER_STEP = 3;

/**
 * D125 (docs/HELP_KINDS_PLAN.md): levels 1 and 2 come in three kinds,
 * «Dessin», «Exemple», «Règle», and the one that helps HIM opens first.
 * Two of the six slots already exist: level 1's «Règle» is `idea` (the idea
 * in words with its legend) and level 2's «Exemple» is `example`. `kinds`
 * holds the four others.
 */
export const EXPLANATION_KINDS = ['picture', 'example', 'rule'] as const;
export type ExplanationKind = (typeof EXPLANATION_KINDS)[number];

/** «Dessin»: a picture drawn read-only and what to look at in it. */
const pictureSchema = (maxSay: number) =>
  z.strictObject({
    say: z.array(RichSchema).min(1).max(maxSay),
    figure: ComponentSpecSchema,
    legend: z.array(LegendRowSchema).max(3).optional(),
  });

/** Level 1's «Exemple»: one or two number lines (ln 0,001 ≈ −6,91), then what they show. */
export const IdeaExampleSchema = z.strictObject({
  lines: z.array(ExampleLineSchema).min(1).max(2),
  after: RichSchema.optional(),
});

/** Level 2's «Règle»: the rule in one to three clean lines. */
export const RuleKindSchema = z.strictObject({
  lines: z.array(ExampleLineSchema).min(1).max(3),
  note: RichSchema.optional(),
});

export const KindsSchema = z.strictObject({
  /** Level 1: short (one sentence, a small picture, one or two lines). */
  idea: z.strictObject({
    picture: pictureSchema(1),
    example: IdeaExampleSchema,
  }),
  /** Level 2: full. */
  example: z.strictObject({
    picture: pictureSchema(2),
    rule: RuleKindSchema,
  }),
});
export type Kinds = z.infer<typeof KindsSchema>;

export const LadderSchema = z.strictObject({
  idea: IdeaSchema,
  example: ExampleSchema,
  method: MethodSchema,
  /**
   * The four kind pieces of D125. Optional here so a step without them
   * still draws (today's levels); the content check (`kindIssues`)
   * requires them on every step of every exercise.
   */
  kinds: KindsSchema.optional(),
  /**
   * Three prepared questions with their answers (D111). Optional while the
   * exercises written before D111 get theirs (`QUESTIONS_PENDING` in
   * checks.ts); required on every step of any other exercise.
   */
  questions: z.array(HelpQuestionSchema).length(QUESTIONS_PER_STEP).optional(),
});
export type Ladder = z.infer<typeof LadderSchema>;
export type LadderLevel = 1 | 2 | 3;

/** A symbol or a French word of the paper, explained at once on a long press. */
export const GlossaryEntrySchema = z.strictObject({
  id: Id,
  /**
   * What he long-presses: LaTeX as the screen shows it (p(A \cap F)) or the
   * paper's French words (Montrer que). Compared without spaces.
   */
  match: z.array(z.string().min(1)).min(1),
  /** What it means («الزوز مع بعض»), one to three short paragraphs. */
  meaning: z.array(RichSchema).min(1).max(3),
  /** How it is read aloud in French («p de A inter F»). */
  reading: z.string().min(1).optional(),
  /** Why it is used in this exercise (never a result he has not found). */
  use: z.array(RichSchema).min(1).max(2).optional(),
});
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>;

export const HelpFileSchema = z.strictObject({
  exerciseId: Id,
  contentVersion: z.string().min(1),
  reviewed: z.literal(false),
  /** By question id, then by the step's frame id (mt1.c_path). */
  ladders: z.record(Id, z.record(Id, LadderSchema)),
  glossary: z.array(GlossaryEntrySchema),
});
export type HelpFile = z.infer<typeof HelpFileSchema>;
