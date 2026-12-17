/**
 * The exam paper as each screen needs it (DESIGN.md §4.3, §4.4).
 * - The paper screen shows every part (`exercise.paper.parts`).
 * - The picker chips and the «الورقة» sheet show only the parts the app
 *   teaches (a part holding at least one authored question), with
 *   sub-questions flattened to «a) …» lines, exactly as before the paper was
 *   nested (D6).
 * - A part's opening (`intro`) is printed above its first question
 *   everywhere: the exercise `statement` holds only what all parts share.
 */
import type { PaperExercise } from './paperOnly';
import type { Exercise, PaperPart, PaperQuestion, Rich } from './schema';

/** What these read: an exercise, or its paper alone (a card before the download, §6.11). */
type PaperLike = Pick<PaperExercise, 'paper' | 'parts' | 'statement'>;

/** The paper parts the app teaches; without a paper list, one part of the authored parts. */
export function appPaperParts(exercise: PaperLike): PaperPart[] {
  if (!exercise.paper) {
    return [
      {
        questions: exercise.parts.map(p => ({
          id: p.id,
          label: p.id,
          wording: [p.goal],
          status: 'available' as const,
        })),
      },
    ];
  }
  const authored = new Set(exercise.parts.map(p => p.id));
  return exercise.paper.parts.filter(part =>
    part.questions.some(q => authored.has(q.id)),
  );
}

/** A question's wording on one list: its own lines, then «a) …» per sub-question. */
export function flatWording(q: PaperQuestion): Rich[] | undefined {
  const subs = (q.subs ?? []).flatMap(s =>
    s.wording.map((w, i) =>
      i === 0 && w.fr !== undefined ? { ...w, fr: `${s.label}) ${w.fr}` } : w,
    ),
  );
  const lines = [...(q.wording ?? []), ...subs];
  return lines.length > 0 ? lines : undefined;
}

/** The questions of the parts the app teaches, sub-questions flattened. */
export function appPaperQuestions(exercise: PaperLike): PaperQuestion[] {
  return appPaperRows(exercise).map(r => r.question);
}

/**
 * A question of the app's list, with what the paper prints above it: on a
 * part's first question, the part's heading («Partie B») and opening
 * (« Tirage successif sans remise : … »); empty on the others.
 */
export interface PaperRow {
  question: PaperQuestion;
  heading: Rich | null;
  intro: Rich[];
}

/** The questions of the parts the app teaches, each part's opening on its first one. */
export function appPaperRows(exercise: PaperLike): PaperRow[] {
  return appPaperParts(exercise).flatMap(part =>
    part.questions.map((q, i) => {
      const wording = flatWording(q);
      return {
        question: {
          id: q.id,
          label: q.label,
          status: q.status,
          ...(wording && { wording }),
        },
        heading: i === 0 ? part.heading ?? null : null,
        intro: i === 0 ? part.intro ?? [] : [],
      };
    }),
  );
}

/**
 * The opening of the paper part that holds this question (« Le joueur joue
 * trois parties… »): what the question means without the rest of the paper.
 * Empty when the part has none.
 */
export function partIntro(exercise: PaperLike, questionId: string): Rich[] {
  const part = exercise.paper?.parts.find(p =>
    p.questions.some(q => q.id === questionId),
  );
  return part?.intro ?? [];
}

/**
 * A math line that defines a function: its name (a letter, φ, or a command
 * such as `\varphi`), maybe an index, then «(x) =» («h(x) = …», «f_1(x)=…»).
 */
const DEFINES =
  /^\s*(?:[A-Za-zͰ-Ͽ]|\\[A-Za-z]+)\s*(?:_\s*(?:\{[^{}]*\}|[A-Za-z0-9]))?\s*\(\s*x\s*\)\s*=/;
export const definesFunction = (math: string): boolean => DEFINES.test(math);

/**
 * The math line the board pins above a question's steps (owner, 2026-11-29):
 * the function it works on. An opening may list several expressions
 * («a) lim … b) lim …», 3s-se-limites-continuite-ex1 Partie A), so a line
 * that defines a function comes first: the part opening's, else the
 * statement's; then the question's own first math line; then the opening's
 * first math line, else the statement's math.
 */
export function pinnedMath(
  exercise: PaperLike,
  questionId: string,
): string | undefined {
  const opening = partIntro(exercise, questionId).flatMap(r => r.math ?? []);
  const statement = exercise.statement?.math;
  const question = appPaperParts(exercise)
    .flatMap(p => p.questions)
    .find(q => q.id === questionId);
  const own = (question ? flatWording(question) ?? [] : []).flatMap(
    r => r.math ?? [],
  );
  return (
    opening.find(definesFunction) ??
    (statement !== undefined && definesFunction(statement)
      ? statement
      : undefined) ??
    own[0] ??
    opening[0] ??
    statement
  );
}

/**
 * Where the exercise starts, for a one-line lead: its statement, else its
 * first part's opening, else its first question (a paper that starts with «1.»).
 */
export function exerciseOpening(exercise: PaperLike): Rich | undefined {
  const first = appPaperParts(exercise)[0];
  return (
    exercise.statement ?? first?.intro?.[0] ?? first?.questions[0]?.wording?.[0]
  );
}

/** Words of a text, spaces evened out, for «is this text in that one». */
const evened = (t: string): string => t.replace(/\s+/g, ' ').trim();
/** Shorter texts («Calculer», «Montrer que») may stand in an opening by chance. */
const PROBE_MIN = 20;

/**
 * An analysis exercise's function, pinned on the board above every step
 * (UX retest 2026-11-25, K2): each part's opening holds it as a `math` line
 * («Soit f la fonction définie sur ℝ par» + «f(x) = …»), else the
 * statement does. A part with neither pins nothing. One line each.
 */
export function pinnedFunctionIssues(exercise: Exercise): string[] {
  if (exercise.subject !== 'analysis' || !exercise.paper) {
    return [];
  }
  const shared = exercise.statement?.math !== undefined;
  return exercise.paper.parts.flatMap((part, i) =>
    (part.intro ?? []).some(r => r.math !== undefined) || shared
      ? []
      : [
          `${part.heading?.fr ?? `part ${i + 1}`}: its opening has no math line (the function the board pins): write it «Soit f … par» with "math": "f(x) = …"`,
        ],
  );
}

/**
 * The statement holds only what all parts share (docs/NEW_EXERCISE.md):
 * a question's wording or a part's opening inside it is printed twice on
 * every screen (the statement, then the question cards). One line each.
 */
export function statementIssues(exercise: Exercise): string[] {
  const statement = evened(exercise.statement?.fr ?? '');
  if (!statement || !exercise.paper) {
    return [];
  }
  const inStatement = (r: Rich): boolean => {
    const t = evened(r.fr ?? '');
    return t.length >= PROBE_MIN && statement.includes(t);
  };
  const short = (r: Rich): string => {
    const t = evened(r.fr ?? '');
    return t.length > 50 ? `${t.slice(0, 50)}…` : t;
  };
  return exercise.paper.parts.flatMap(part => [
    ...(part.intro ?? [])
      .filter(inStatement)
      .map(
        r =>
          `the statement holds a part's opening («${short(
            r,
          )}»): it belongs in that part's paper intro only`,
      ),
    ...part.questions.flatMap(q =>
      [...(q.wording ?? []), ...(q.subs ?? []).flatMap(s => s.wording)]
        .filter(inStatement)
        .map(
          r =>
            `the statement holds question ${q.label} («${short(
              r,
            )}»): keep only the text printed before question 1`,
        ),
    ),
  ]);
}
