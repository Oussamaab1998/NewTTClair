/**
 * «Formules» content (docs/FORMULAS_PLAN.md stage 1, and the rule format v2
 * of docs/FORMULAS_FEED_PLAN.md, stage F1): a theme file holds the rules of
 * a theme. Every rule has a `kind`:
 * - `derivative`: the derivative of `of` is `d`, checked on sample functions;
 * - `identity`: `lhs = rhs`, checked on random values of its letters, or on
 *   values a sampler computes (a sequence built step by step, events counted
 *   in a small universe), never on the formula itself;
 * - `limit`: a known limit, with a numeric hint only (a teacher checks it);
 * - `theorem`: a statement with hypotheses, checked by a teacher only.
 * Formulas are machine expressions for the safe parser, and the LaTeX the
 * student sees is drawn from them (display.ts), so what is shown is what was
 * checked (hard rule 1). Theorems are French text.
 *
 * The French is simple, for the student, and `reviewed: false` until a
 * Tunisian maths teacher reads it (CLAUDE.md).
 */
import { z } from 'zod';

/** The letters a derivative law may use. U is u′ and V is v′. */
export const FORMULA_VARIABLES = ['x', 'u', 'v', 'U', 'V', 'n', 'k'] as const;
export type FormulaVariable = (typeof FORMULA_VARIABLES)[number];

/** An expression for the safe parser. */
const Machine = z.string().min(1).max(160);
/** Student-facing French text. */
const Fr = z.string().min(1).max(260);
const Id = z.string().regex(/^[a-z][a-z0-9_]*$/);
const RuleId = z.string().regex(/^[a-z]+\.[a-z0-9_]+$/);
/** Exactly one "?" (the hole of «Complète»). */
const WithHole = Machine.regex(/^[^?]*\?[^?]*$/, 'exactly one "?"');

const base = {
  /** "<theme>.<name>", e.g. "deriv.quotient", "ln.produit". */
  id: RuleId,
  /** Its usual name, like «Dérivée d’un quotient». */
  name: Fr,
  /** Curriculum chapters that teach it, all of one school year. */
  chapters: z.array(z.string().min(1)).min(1),
  /** When it holds, like «u et v dérivables sur I, v(x) ≠ 0 sur I». */
  condition: Fr.optional(),
};

/** A trap's words: a name for the error, then the rule in a sentence or two. */
const trapWords = {
  /** Unique in its rule, e.g. "forgot_square". */
  id: Id,
  /** Like «Oublier le carré» (no full stop). */
  title: Fr,
  /** Ends with a full stop. */
  why: Fr,
};

// derivative (v1)

/** A wrong form students write instead of the rule's derivative. */
export const TrapSchema = z.object({ ...trapWords, d: Machine }).strict();
export type Trap = z.infer<typeof TrapSchema>;

/** A worked function: f, its derivative, and the parts the rule reads in it. */
export const ExampleSchema = z
  .object({
    /** f(x), in x only. */
    f: Machine,
    /** f′(x), in x only, as the student would end. */
    d: Machine,
    /** The domain in words, like «pour x ≠ 3». */
    where: Fr.optional(),
    /** The parts: f is the law's function with these (each in x). */
    u: Machine.optional(),
    v: Machine.optional(),
    n: z.number().int().optional(),
    k: z.number().optional(),
  })
  .strict();
export type FormulaExample = z.infer<typeof ExampleSchema>;

/** «Complète»: the derivative with one hole and four tiles for it. */
export const CompleteSchema = z
  .object({
    /** The rule's derivative with exactly one "?" for the hole. */
    template: WithHole,
    tiles: z.array(Machine).length(4),
    /** Index of the one tile that makes the law true. */
    right: z.number().int().min(0).max(3),
  })
  .strict();
export type Complete = z.infer<typeof CompleteSchema>;

export const DerivativeRuleSchema = z
  .object({
    ...base,
    kind: z.literal('derivative'),
    /** The law: the derivative of `of` is `d`. */
    law: z.object({ of: Machine, d: Machine }).strict(),
    /** How it is said aloud in French. */
    say: Fr,
    example: ExampleSchema,
    traps: z.array(TrapSchema).min(1).max(4),
    /** The justification sentence for the exam copy. */
    copy: Fr,
    complete: CompleteSchema,
  })
  .strict();
export type DerivativeRule = z.infer<typeof DerivativeRuleSchema>;

// identity

/** Where a letter's random values are drawn (identity.ts has the ranges). */
export const DOMAINS = [
  'real',
  'positive',
  'nonzero',
  'integer',
  'natural',
  'natural1',
  'prob',
  'angle',
] as const;
export type Domain = (typeof DOMAINS)[number];

/** Values computed together, by simulation (identity.ts says which letters each sets). */
export const SAMPLERS = ['arith', 'geom', 'events2'] as const;
export type SamplerName = (typeof SAMPLERS)[number];

/** A letter of an identity: its domain (unless a sampler sets it) and how it is shown. */
export const LetterSchema = z
  .object({
    domain: z.enum(DOMAINS).optional(),
    /** LaTeX shown for it, e.g. "P(A)", "u_{n}" (default: the letter). */
    show: z.string().min(1).max(40).optional(),
  })
  .strict();
export type Letter = z.infer<typeof LetterSchema>;

export const IdentityRuleSchema = z
  .object({
    ...base,
    kind: z.literal('identity'),
    /** One-letter names (not e or i), each with its domain or set by the sampler. */
    letters: z.record(z.string().regex(/^[a-df-hj-zA-Z]$/), LetterSchema),
    sampler: z.enum(SAMPLERS).optional(),
    law: z.object({ lhs: Machine, rhs: Machine }).strict(),
    say: Fr.optional(),
    /** Values shown as a worked example (they must satisfy the law). */
    example: z.record(z.string(), z.number()).optional(),
    /** A wrong right side students write. */
    traps: z.array(z.object({ ...trapWords, rhs: Machine }).strict()).min(1).max(4),
    copy: Fr.optional(),
    /** The right side with a hole, and four tiles for it. */
    complete: z
      .object({ template: WithHole, tiles: z.array(Machine).length(4), right: z.number().int().min(0).max(3) })
      .strict(),
  })
  .strict();
export type IdentityRule = z.infer<typeof IdentityRuleSchema>;

// limit

/** Where x goes: ±∞, or a number from one side or both. */
export const AtSchema = z.union([
  z.literal('+inf'),
  z.literal('-inf'),
  z.object({ to: z.number(), side: z.enum(['left', 'right', 'both']) }).strict(),
]);
export type At = z.infer<typeof AtSchema>;
/** The value of a limit: an expression, or ±∞. */
export const LimitValueSchema = z.union([z.literal('+inf'), z.literal('-inf'), Machine]);
export type LimitValue = z.infer<typeof LimitValueSchema>;

export const LimitRuleSchema = z
  .object({
    ...base,
    kind: z.literal('limit'),
    /** f in x (and n, a whole number ≥ 1, when given). */
    law: z.object({ f: Machine, at: AtSchema, value: LimitValueSchema }).strict(),
    /** Values of n the check tries (default: none, f has no n). */
    n: z.array(z.number().int().min(1)).optional(),
    say: Fr.optional(),
    traps: z
      .array(z.object({ ...trapWords, value: LimitValueSchema }).strict())
      .min(1)
      .max(3),
    /** Four values for «Complète», one of them right. */
    complete: z
      .object({ tiles: z.array(LimitValueSchema).length(4), right: z.number().int().min(0).max(3) })
      .strict(),
  })
  .strict();
export type LimitRule = z.infer<typeof LimitRuleSchema>;

// theorem

/** A statement: «Si … et …, alors …». Math inside is plain Unicode (f(a) × f(b) < 0). */
export const StatementSchema = z
  .object({ if: z.array(Fr).min(1).max(4), then: Fr })
  .strict();
export type Statement = z.infer<typeof StatementSchema>;

export const TheoremRuleSchema = z
  .object({
    ...base,
    kind: z.literal('theorem'),
    statement: StatementSchema,
    /** A wrong statement (a hypothesis removed, the conclusion changed). */
    traps: z.array(z.object({ ...trapWords, statement: StatementSchema }).strict()).min(1).max(3),
    copy: Fr.optional(),
    /** «Complète la condition»: one hypothesis hidden, four hypotheses as tiles. */
    complete: z
      .object({
        hide: z.number().int().min(0).max(3),
        tiles: z.array(Fr).length(4),
        right: z.number().int().min(0).max(3),
      })
      .strict(),
  })
  .strict();
export type TheoremRule = z.infer<typeof TheoremRuleSchema>;

export const RuleSchema = z.discriminatedUnion('kind', [
  DerivativeRuleSchema,
  IdentityRuleSchema,
  LimitRuleSchema,
  TheoremRuleSchema,
]);
export type FormulaRule = z.infer<typeof RuleSchema>;
export type RuleKind = FormulaRule['kind'];
export const RULE_KINDS: readonly RuleKind[] = ['derivative', 'identity', 'limit', 'theorem'];

export const ThemeSchema = z
  .object({
    v: z.literal(1),
    /** e.g. "derivees". */
    theme: z.string().regex(/^[a-z][a-z0-9-]*$/),
    /** French title, e.g. «Dérivées». */
    title: Fr,
    reviewed: z.boolean(),
    rules: z.array(RuleSchema).min(1),
  })
  .strict();
export type FormulaTheme = z.infer<typeof ThemeSchema>;
