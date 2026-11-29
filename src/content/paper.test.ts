import fs from 'node:fs';
import path from 'node:path';

import { CATALOG } from '../app/exercises';
import ex2 from './fixtures/ex2.v050.json';
import ex2Misconceptions from './fixtures/ex2Misconceptions.v050.json';
import ex4 from './fixtures/ex4.v010.json';
import ex4Misconceptions from './fixtures/ex4Misconceptions.v010.json';
import { loadExercise } from './loader';
import {
  appPaperParts,
  appPaperQuestions,
  appPaperRows,
  definesFunction,
  exerciseOpening,
  partIntro,
  pinnedMath,
  statementIssues,
} from './paper';
import type { Exercise, Rich } from './schema';

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
/** An editable copy of ex4 (the JSON import's literal types are too narrow to mutate). */
type LooseQuestion = {
  id: string;
  label: string;
  status: string;
  wording?: Rich[];
  subs?: { label: string; wording: Rich[] }[];
};
type LooseEx4 = Omit<typeof ex4, 'paper'> & {
  paper: {
    source?: string;
    points?: number;
    parts: { heading?: Rich; intro?: Rich[]; questions: LooseQuestion[] }[];
  };
};
const ex4Copy = () => clone(ex4) as unknown as LooseEx4;
const errorsOf = (raw: unknown) => {
  const r = loadExercise(raw, ex4Misconceptions);
  return r.ok ? [] : r.errors;
};
const loaded = (raw: unknown, lib: unknown): Exercise => {
  const r = loadExercise(raw, lib as typeof ex4Misconceptions);
  if (!r.ok) {
    throw new Error(r.errors.join('\n'));
  }
  return r.loaded.exercise;
};
/** Partie A of ex4 (the part the app teaches). */
const partA = (raw: LooseEx4) => raw.paper.parts[0]!.questions;

describe('the exam paper (number, subject, paper)', () => {
  it('both exercises load with their number, subject and paper', () => {
    for (const [raw, lib, n] of [
      [ex2, ex2Misconceptions, 2],
      [ex4, ex4Misconceptions, 4],
    ] as const) {
      const r = loadExercise(raw, lib);
      expect(r.ok && r.loaded.exercise.number).toBe(n);
      expect(
        r.ok && r.loaded.exercise.paper?.parts[0]?.questions.length,
      ).toBeGreaterThan(0);
    }
  });

  it('ex4: source, 7 points, Parties A / B / C with sub-questions (D6)', () => {
    const paper = loaded(ex4, ex4Misconceptions).paper!;
    expect(paper.source).toBe(
      'Examen du baccalauréat · Session de contrôle 2022 · Mathématiques',
    );
    expect(paper.points).toBe(7);
    expect(paper.parts.map(p => p.heading?.fr)).toEqual([
      'Partie A',
      'Partie B',
      'Partie C',
    ]);
    const b2 = paper.parts[1]!.questions.find(q => q.id === 'B2')!;
    expect(b2.subs?.map(s => s.label)).toEqual(['a', 'b', 'c']);
    // Not authored: «قريبا» in the app.
    expect(
      paper.parts
        .slice(1)
        .every(p => p.questions.every(q => q.status === 'soon')),
    ).toBe(true);
  });

  it('the app scope (chips, «الورقة»): Partie A only, A3 as its two «a) b)» lines', () => {
    const ex = loaded(ex4, ex4Misconceptions);
    expect(appPaperParts(ex).map(p => p.heading?.fr)).toEqual(['Partie A']);
    const qs = appPaperQuestions(ex);
    expect(qs.map(q => q.id)).toEqual(['A1', 'A2', 'A3', 'A4']);
    expect(qs.find(q => q.id === 'A3')!.wording!.map(w => w.fr)).toEqual([
      'a) Montrer que, pour tout réel x,',
      'b) Dresser le tableau de variation de f.',
    ]);
    const ex2Ids = appPaperQuestions(loaded(ex2, ex2Misconceptions)).map(
      q => q.id,
    );
    expect(ex2Ids).toEqual(['1a', '1b', '2a', '2b', '3a', '3b']);
  });

  it('an authored part must be available, a missing one soon, none forgotten', () => {
    const soonAuthored = ex4Copy();
    partA(soonAuthored)[0]!.status = 'soon';
    expect(errorsOf(soonAuthored).join('\n')).toContain(
      'paper question A1 is authored: status must be available',
    );
    const availableMissing = ex4Copy();
    partA(availableMissing)[1]!.status = 'available';
    expect(errorsOf(availableMissing).join('\n')).toContain(
      'paper question A2 is not authored: status must be soon',
    );
    const availableLater = ex4Copy();
    availableLater.paper.parts[2]!.questions[0]!.status = 'available';
    expect(errorsOf(availableLater).join('\n')).toContain(
      'paper question C1 is not authored: status must be soon',
    );
    const forgotten = ex4Copy();
    forgotten.paper.parts[0]!.questions = partA(forgotten).slice(1);
    expect(errorsOf(forgotten).join('\n')).toContain(
      'part A1 is missing from the paper list',
    );
    const dup = ex4Copy();
    dup.paper.parts[1]!.questions.push(clone(partA(dup)[3]!));
    expect(errorsOf(dup).join('\n')).toContain('duplicate paper question A4');
  });

  it('paper formulas must parse like every other formula (sub-questions and intros too)', () => {
    const bad = ex4Copy();
    partA(bad)[1]!.wording![0]!.math = '\\lim_{x';
    expect(errorsOf(bad).join('\n')).toMatch(/formula/);
    const badSub = ex4Copy();
    badSub.paper.parts[2]!.questions[1]!.subs![1]!.wording[0]!.math =
      '\\frac{1}';
    expect(errorsOf(badSub).join('\n')).toMatch(/formula/);
    const badIntro = ex4Copy();
    badIntro.paper.parts[1]!.intro![0]!.math = '\\int_{0';
    expect(errorsOf(badIntro).join('\n')).toMatch(/formula/);
  });
});

/**
 * Wording guard: every paper string (source, part headings and intros,
 * question and sub-question wording) is either the part's own goal (already
 * exam wording in the content) or appears verbatim in the "Exam wording"
 * section of docs/exercises/EX4_ANALYSIS.md. This compares with that
 * TRANSCRIPTION only (Partie A "to verify against the PDF"; Parties B and C
 * verified by the product owner on 2026-10-21), not with the exam itself: no
 * exam PDF is in the repo.
 */
describe('the statement is the opening; a part opens above its first question', () => {
  it("rows: a part's heading and opening on its first question only", () => {
    const ex = loaded(ex4, ex4Misconceptions);
    expect(
      appPaperRows(ex).map(r => [
        r.question.id,
        r.heading?.fr ?? null,
        r.intro.length,
      ]),
    ).toEqual([
      ['A1', 'Partie A', 0],
      ['A2', null, 0],
      ['A3', null, 0],
      ['A4', null, 0],
    ]);
    expect(appPaperRows(ex).map(r => r.question)).toEqual(
      appPaperQuestions(ex),
    );
  });

  it("partIntro: the opening of the question's own part (every question of it)", () => {
    const ex = loaded(ex4, ex4Misconceptions);
    for (const id of ['B1', 'B3']) {
      expect(partIntro(ex, id).map(r => r.fr)).toEqual([
        'Soit F la fonction définie sur ]0, +∞[ par',
      ]);
    }
    expect(partIntro(ex, 'A1')).toEqual([]);
    expect(partIntro(ex, 'no-such-question')).toEqual([]);
  });

  it('definesFunction: a name (letter, φ, \\varphi, an index), then «(x) =»', () => {
    for (const m of [
      'h(x) = \\frac{2x^{2} + |x|}{x}',
      'f(x)=e^{x}',
      '\\varphi(x) = \\ln x',
      'φ(x) = \\ln x - x + 1',
      'f_1(x) = x',
      'f_{2}(x) = x',
    ]) {
      expect(definesFunction(m)).toBe(true);
    }
    for (const m of [
      '\\text{a) } \\lim_{x \\to 2} \\frac{x^{3} - 8}{x^{2} - 4}',
      '\\lim_{x \\to 0^{+}} h(x)',
      'I_{n} = \\int_{0}^{1} t^{n} dt',
      "f'(x) = 2x",
      '\\frac{x + 1}{x - 3}',
    ]) {
      expect(definesFunction(m)).toBe(false);
    }
  });

  it('pinnedMath: the function the question works on (owner, 2026-11-29)', () => {
    const exercise = (id: string): Exercise => {
      const e = CATALOG.find(x => x.id === id)!;
      if (!e.result.ok) {
        throw new Error(e.result.errors.join('\n'));
      }
      return e.result.loaded.exercise;
    };
    // An opening that lists limits (a), b), c), d)): each question's own.
    const lc = exercise('3s-se-limites-continuite-ex1');
    expect(pinnedMath(lc, 'lc1A1c')).toBe(
      '\\lim_{x \\to 3} \\sqrt{\\frac{x^{2} - 9}{x - 3}}',
    );
    expect(pinnedMath(lc, 'lc1A1d')).toBe(
      '\\lim_{x \\to -1} \\frac{x^{2} + 3x + 2}{|x| - 1}',
    );
    // An opening that defines its function wins over the question's line.
    expect(pinnedMath(lc, 'lc1A2r')).toBe('h(x) = \\frac{2x^{2} + |x|}{x}');
    expect(pinnedMath(lc, 'lc1B2')).toBe(
      'f(x) = \\frac{x^{2} - 3x + 2}{\\sqrt{x} - 1}',
    );
    // Else the statement's function; else nothing to pin.
    expect(pinnedMath(exercise('3s-se-nombre-derive-ex2'), 'nd2q2b')).toBe(
      exercise('3s-se-nombre-derive-ex2').statement?.math,
    );
    expect(pinnedMath(lc, 'no-such-question')).toBeUndefined();
  });

  it('pinnedMath: unchanged where every opening defines its function', () => {
    const before = (e: Exercise, id: string) =>
      partIntro(e, id).find(r => r.math !== undefined)?.math ??
      e.statement?.math;
    const cases: Record<string, string[]> = {
      '4s-m-ln-ex1': ['ln1A1a1', 'ln1A1d', 'ln1B2a', 'ln1B4b'],
      '4s-m-exp-ex1': ['exp1A1a2', 'exp1B2a', 'exp1B3a', 'exp1B4'],
      'bac2022c-ex4': ['A1', 'A2', 'A3a', 'A4'],
    };
    for (const [id, questions] of Object.entries(cases)) {
      const e = CATALOG.find(x => x.id === id)!;
      if (!e.result.ok) {
        throw new Error(e.result.errors.join('\n'));
      }
      const ex = e.result.loaded.exercise;
      for (const q of questions) {
        expect([id, q, pinnedMath(ex, q)]).toEqual([id, q, before(ex, q)]);
        expect(pinnedMath(ex, q)).toBeDefined();
      }
    }
  });

  it("exerciseOpening: the statement, else the first part's opening, else question 1", () => {
    const ex = loaded(ex4, ex4Misconceptions);
    expect(exerciseOpening(ex)).toBe(ex.statement);
    const bare = clone(ex);
    delete bare.statement;
    expect(exerciseOpening(bare)?.fr).toBe('Montrer que f est paire.');
    bare.paper!.parts[0]!.intro = [{ fr: 'Soit E = {1, 2, 3}.' }];
    expect(exerciseOpening(bare)?.fr).toBe('Soit E = {1, 2, 3}.');
  });

  it("statementIssues: a question or a part's opening copied into the statement", () => {
    expect(statementIssues(loaded(ex4, ex4Misconceptions))).toEqual([]);
    const withQuestion = ex4Copy();
    withQuestion.statement.fr += ' 1. Montrer que f est paire.';
    expect(statementIssues(loaded(withQuestion, ex4Misconceptions))).toEqual([
      expect.stringContaining('«Montrer que f est paire.»'),
    ]);
    const withOpening = ex4Copy();
    withOpening.statement.fr += ' Pour tout n ∈ ℕ*, on pose';
    expect(statementIssues(loaded(withOpening, ex4Misconceptions))).toEqual([
      expect.stringContaining("a part's opening («Pour tout n ∈ ℕ*, on pose»)"),
    ]);
    // A short wording («Montrer que») may stand in an opening by chance.
    const short = ex4Copy();
    short.statement.fr += ' Montrer que';
    expect(statementIssues(loaded(short, ex4Misconceptions))).toEqual([]);
  });
});

describe('paper wording is transcribed, never paraphrased', () => {
  const doc = fs.readFileSync(
    path.resolve(__dirname, '../../docs/exercises/EX4_ANALYSIS.md'),
    'utf8',
  );
  const transcription = doc.split('## Exam wording')[1]!.split('\n## ')[0]!;
  // The doc writes LaTeX as JSON strings ("\\lim"): compare unescaped too.
  const section = transcription.concat(
    '\n',
    transcription.replace(/\\\\/g, '\\'),
  );
  const strings = (r: Rich) =>
    [r.fr, r.math].filter((s): s is string => s !== undefined);

  type RawPaper = {
    source?: string;
    parts: {
      heading?: Rich;
      intro?: Rich[];
      questions: {
        id: string;
        wording?: Rich[];
        subs?: { wording: Rich[] }[];
      }[];
    }[];
  };
  /** Every paper string with where it comes from (the question id, if any). */
  function paperStrings(paper: RawPaper): { at: string; s: string }[] {
    const out: { at: string; s: string }[] = [];
    if (paper.source !== undefined) {
      out.push({ at: 'source', s: paper.source });
    }
    for (const part of paper.parts) {
      for (const r of [
        ...(part.heading ? [part.heading] : []),
        ...(part.intro ?? []),
      ]) {
        strings(r).forEach(s => out.push({ at: 'part', s }));
      }
      for (const q of part.questions) {
        const rich = [
          ...(q.wording ?? []),
          ...(q.subs ?? []).flatMap(sub => sub.wording),
        ];
        rich.forEach(r => strings(r).forEach(s => out.push({ at: q.id, s })));
      }
    }
    return out;
  }
  function offenders(raw: {
    parts: { id: string; goal: unknown }[];
    paper: unknown;
  }) {
    const goals = new Map(raw.parts.map(p => [p.id, p.goal as Rich]));
    return paperStrings(raw.paper as RawPaper)
      .filter(({ at, s }) => {
        const goal = goals.get(at);
        const fromGoal = goal !== undefined && strings(goal).includes(s);
        return !fromGoal && !section.includes(s);
      })
      .map(({ at, s }) => `${at}: ${s}`);
  }

  it.each([
    ['ex2', ex2],
    ['ex4', ex4],
  ] as const)('%s', (_, content) => {
    expect(offenders(content)).toEqual([]);
  });

  it('fails on anything not in the transcription (an invented sub-question, a changed word)', () => {
    const invented = ex4Copy();
    invented.paper.parts[1]!.questions[1]!.subs!.push({
      label: 'd',
      wording: [{ fr: 'Montrer que g est continue.' }],
    });
    expect(offenders(invented)).toEqual(['B2: Montrer que g est continue.']);
    const changed = ex4Copy();
    changed.paper.parts[2]!.intro![0]!.fr = 'Pour tout n ∈ ℕ, on pose';
    expect(offenders(changed)).toEqual(['part: Pour tout n ∈ ℕ, on pose']);
  });
});
