/**
 * A « Montrer que » answer as a proof chain (C1, decision D115). Each step is
 * a claim (a line judged by the board's existing line judges, or a picked
 * sentence) plus its reasons (cards of the C22 library, earlier questions,
 * earlier steps). The shapes are the ones the bac uses: a straight chain,
 * a chain of ⇔, cases, induction, contradiction, analyse then synthèse, and
 * true/false. Plan: docs/bac/maths/PHASE0_PLAN.md.
 *
 * The proof engine never judges a line itself: the board's `evaluateLine`
 * gives a line claim's verdict and the engine only records it (state.ts).
 * A line claim names a plan-card key of the method block (`card`).
 */
import { z } from 'zod';

import { REASON_ID } from '../content/reasons/schema';

const Id = z.string().regex(/^[A-Za-z0-9_.-]+$/);

/**
 * A reason: a C22 card id (`an.bijection`), an earlier question (`q:2.a`),
 * an earlier step of this proof (`step:s1`), the induction hypothesis (`hr`),
 * a computation (`calc`) or a fact of the statement (`given:<name>`).
 */
export const ReasonRefSchema = z
  .string()
  .refine(
    r =>
      REASON_ID.test(r) ||
      /^q:[A-Za-z0-9.]+$/.test(r) ||
      /^step:[A-Za-z0-9_.-]+$/.test(r) ||
      /^given:[A-Za-z0-9_.-]+$/.test(r) ||
      r === 'hr' ||
      r === 'calc',
    { message: 'unknown reason reference' },
  );
export type ReasonRef = string;

/** A card the student can pick as a claim or a negation. */
export const ProofCardSchema = z.strictObject({
  id: Id,
  /** French, as written on the copy. */
  text: z.string().min(1),
  truth: z.enum(['true', 'false']),
  misconceptionId: z.string().optional(),
});
export type ProofCard = z.infer<typeof ProofCardSchema>;

export const ClaimSpecSchema = z.discriminatedUnion('kind', [
  /**
   * A line he writes, judged by the board on the main node of this plan-card
   * key (`signs`, `frame`: the template's card keys, frame.ts evaluateLine);
   * done when that node is credited.
   */
  z.strictObject({ kind: z.literal('line'), card: Id }),
  /** A sentence he picks among cards (exactly one true). */
  z.strictObject({
    kind: z.literal('pick'),
    cards: z.array(ProofCardSchema).min(2).max(5),
  }),
]);
export type ClaimSpec = z.infer<typeof ClaimSpecSchema>;

/** A tempting wrong reason and the error it names in « Mes erreurs ». */
export const DistractorSchema = z.strictObject({
  ref: ReasonRefSchema,
  misconceptionId: z.string().optional(),
});

/**
 * The reasons of a step: any one `sets` entry fully picked is right. A pick
 * inside a set but short of it is « vrai, mais pas assez » (D115 choice 4).
 * A pick outside every set is wrong.
 */
export const ReasonsSpecSchema = z.strictObject({
  sets: z.array(z.array(ReasonRefSchema).min(1)).min(1),
  distractors: z.array(DistractorSchema).max(4).default([]),
});
export type ReasonsSpec = z.infer<typeof ReasonsSpecSchema>;

export const StepSpecSchema = z.strictObject({
  id: Id,
  claim: ClaimSpecSchema,
  /** Absent: a computed line whose reason is « calcul ». */
  reasons: ReasonsSpecSchema.optional(),
  /**
   * The French sentence of « Ma copie ». `{car}` is replaced by the reasons
   * he picked; without it they are added in brackets at the end.
   */
  copy: z.string().min(1),
});
export type StepSpec = z.infer<typeof StepSpecSchema>;

const Base = {
  id: Id,
  /** The conclusion's French sentence, shown at the bottom from the start. */
  goal: z.string().min(1),
  /** Other accepted step lists (D115 choice 9), shown after a right proof. */
  routes: z.array(z.array(StepSpecSchema).min(1)).max(3).default([]),
};

export const LinkSchema = z.enum(['iff', 'implies']);
export type Link = z.infer<typeof LinkSchema>;

export const ProofSpecSchema = z
  .discriminatedUnion('shape', [
    z.strictObject({
      ...Base,
      shape: z.literal('chain'),
      steps: z.array(StepSpecSchema).min(1).max(8),
    }),
    z.strictObject({
      ...Base,
      shape: z.literal('equiv'),
      steps: z.array(StepSpecSchema).min(2).max(8),
      /** The link that is right between step i and step i + 1. */
      links: z.array(LinkSchema),
    }),
    z.strictObject({
      ...Base,
      shape: z.literal('cases'),
      /** « Selon le reste de x modulo 5 ». */
      by: z.string().min(1),
      cases: z
        .array(
          z.strictObject({ label: z.string().min(1), step: StepSpecSchema }),
        )
        .min(2)
        .max(12),
    }),
    z.strictObject({
      ...Base,
      shape: z.literal('induction'),
      init: StepSpecSchema,
      /** « Supposons a^{2n+1} ≡ a (mod 6) »: becomes the card `hr`. */
      hypothesis: z.string().min(1),
      heredity: z.array(StepSpecSchema).min(1).max(6),
    }),
    z.strictObject({
      ...Base,
      shape: z.literal('contradiction'),
      negation: z.array(ProofCardSchema).min(2).max(4),
      steps: z.array(StepSpecSchema).min(1).max(6),
      contradicts: ReasonsSpecSchema,
    }),
    z.strictObject({
      ...Base,
      shape: z.literal('analysis_synthesis'),
      analysis: z.array(StepSpecSchema).min(1).max(6),
      synthesis: z.array(StepSpecSchema).min(1).max(4),
    }),
    z.strictObject({
      ...Base,
      shape: z.literal('true_false'),
      verdict: z.boolean(),
      /** Faux: one counter-example is enough; Vrai: a proof. */
      justify: z.enum(['counterexample', 'proof']),
      steps: z.array(StepSpecSchema).min(1).max(6),
    }),
  ])
  .superRefine((p, ctx) => {
    if (p.shape === 'equiv' && p.links.length !== p.steps.length - 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'an equiv proof needs one link between each two steps',
      });
    }
    if (p.shape === 'induction' && !p.heredity.some(usesHr)) {
      ctx.addIssue({
        code: 'custom',
        message: 'an induction needs a heredity step whose reasons use hr',
      });
    }
    if (p.shape === 'true_false') {
      const want = p.verdict ? 'proof' : 'counterexample';
      if (p.justify !== want) {
        ctx.addIssue({
          code: 'custom',
          message: `a ${p.verdict ? 'true' : 'false'} claim is justified by a ${want}`,
        });
      }
    }
    const pickClaims = [...stepsOf(p)].filter(s => s.claim.kind === 'pick');
    for (const s of pickClaims) {
      if (s.claim.kind === 'pick') {
        const trues = s.claim.cards.filter(c => c.truth === 'true').length;
        if (trues !== 1) {
          ctx.addIssue({
            code: 'custom',
            message: `step ${s.id}: exactly one true card`,
          });
        }
      }
    }
    const ids = [...stepsOf(p)].map(s => s.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', message: 'step ids must be unique' });
    }
  });
export type ProofSpec = z.infer<typeof ProofSpecSchema>;

function usesHr(s: StepSpec): boolean {
  return s.reasons?.sets.some(set => set.includes('hr')) ?? false;
}

/** Every step of a proof, in reading order (routes excluded). */
export function* stepsOf(p: ProofSpec): Generator<StepSpec> {
  switch (p.shape) {
    case 'chain':
    case 'equiv':
    case 'true_false':
      yield* p.steps;
      return;
    case 'cases':
      for (const c of p.cases) {
        yield c.step;
      }
      return;
    case 'induction':
      yield p.init;
      yield* p.heredity;
      return;
    case 'contradiction':
      yield* p.steps;
      return;
    case 'analysis_synthesis':
      yield* p.analysis;
      yield* p.synthesis;
      return;
  }
}

/** Every error id a proof names (its cards, its distractors), for the loader. */
export function misconceptionsOf(p: ProofSpec): string[] {
  const steps = [...stepsOf(p), ...p.routes.flat()];
  const cards = [
    ...steps.flatMap(s => (s.claim.kind === 'pick' ? s.claim.cards : [])),
    ...(p.shape === 'contradiction' ? p.negation : []),
  ];
  const distractors = [
    ...steps.flatMap(s => s.reasons?.distractors ?? []),
    ...(p.shape === 'contradiction' ? p.contradicts.distractors : []),
  ];
  return [...cards, ...distractors]
    .map(x => x.misconceptionId)
    .filter((id): id is string => id !== undefined);
}
