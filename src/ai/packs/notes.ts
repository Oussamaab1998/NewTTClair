/**
 * What the tutor needs per question beyond the exercise JSON: a short route
 * outline (English, model-facing), when exam notation may appear, the skills
 * and their older prerequisites, and the components that fit. Authored by the
 * dev team from the owner's method session; reviewed: false.
 *
 * The notes are data: one file per exercise, src/content/notes/<id>.json
 * (docs/BACKEND_PLAN.md §6.12 «Every class»), and they travel in the downloaded lesson.
 */
import { downloadedLesson } from '../../content/lessons/downloaded';
import { NOTES_FILES } from '../../content/notes';

export interface QuestionNotes {
  route: string[];
  /** Exam notation (C(n,k), the binomial law) only after this node is credited on any graph. */
  notationAfter: string | null;
  skills: string[];
  prerequisites: string[];
  /** The app's interactive components that fit, and the moment each one helps. */
  components: { name: string; when: string }[];
  /**
   * Notes written for the one-move AI of the hybrid lesson only (the pack of
   * src/ai/move): the AI-led chat is not offered on this question.
   */
  hybridOnly?: true;
}

/**
 * Questions the AI tutor leads (a pack with notes); the others keep the
 * scripted lesson for now. Notes marked `hybridOnly` do not count: they feed
 * the hybrid lesson's moves, and the AI-led chat was never written for them.
 */
export function hasTutorNotes(exerciseId: string, questionId: string): boolean {
  const notes = notesFor(exerciseId)?.[questionId];
  return notes !== undefined && notes.hybridOnly !== true;
}

/**
 * An exercise's notes: a downloaded package's first (docs/BACKEND_PLAN.md
 * §6.10), else the app's file. A package's notes were checked against
 * QuestionNotesSchema before it was kept (src/content/lessons/accept.ts).
 */
export function notesFor(
  exerciseId: string,
): Readonly<Record<string, QuestionNotes>> | undefined {
  const pack = downloadedLesson(exerciseId);
  if (pack) {
    return (pack.notes ?? undefined) as
      | Readonly<Record<string, QuestionNotes>>
      | undefined;
  }
  return bundledNotes(exerciseId);
}

/** The shape of src/content/notes/<id>.json (notes.test.ts checks every file with NotesFileSchema). */
interface NotesFile {
  /** The authors' remarks on the exercise; never sent to the model. */
  about?: string[];
  questions: Readonly<Record<string, QuestionNotes>>;
}

const read = new Map<string, Readonly<Record<string, QuestionNotes>> | undefined>();

/**
 * The notes in the app's own file (src/content/notes/<id>.json), read once.
 * Undefined when the exercise has none, or in a release build (the file is
 * `null` there: the notes come with the downloaded lesson).
 */
export function bundledNotes(
  exerciseId: string,
): Readonly<Record<string, QuestionNotes>> | undefined {
  if (!read.has(exerciseId)) {
    const file = NOTES_FILES[exerciseId]?.() as NotesFile | null | undefined;
    read.set(exerciseId, file?.questions ?? undefined);
  }
  return read.get(exerciseId);
}
