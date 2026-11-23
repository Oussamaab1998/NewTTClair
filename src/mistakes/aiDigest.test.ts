import { errorsDigest, ERRORS_DIGEST_MAX, type ErrorFacts } from './aiDigest';
import type { ErrorLog } from './log';

const seen = (
  at: number,
  exerciseId: string,
  line: string,
  fixed: string | null = null,
) => ({
  at,
  exerciseId,
  questionId: 'q1',
  frameId: 'f1',
  node: 'n1',
  kind: 'line' as const,
  line,
  fixed,
});

const FACTS: Record<string, ErrorFacts> = {
  'mut.square_exponent': {
    title: 'Le carré d’une puissance',
    skillId: 'exp-rules',
  },
  'mut.adds_along_path': {
    title: 'On ajoute sur un chemin',
    skillId: 'tree-path',
  },
};
const facts = (id: string) => FACTS[id] ?? null;

describe('«Mes erreurs» for the AI', () => {
  it('gives his errors on the question’s skills, newest first, with his lines', () => {
    const log: ErrorLog = {
      v: 1,
      entries: {
        'mut.square_exponent': {
          id: 'mut.square_exponent',
          seen: [seen(10, 'ex-a', '(e^x)^2=e^(x^2)', '(e^x)^2=e^(2x)')],
          practice: [],
        },
        'mut.adds_along_path': {
          id: 'mut.adds_along_path',
          seen: [seen(20, 'ex-b', '0.6+0.3')],
          practice: [],
        },
      },
    };
    const d = errorsDigest(log, {
      skills: ['exp-rules'],
      exerciseId: 'ex-a',
      facts,
    });
    expect(d.ids).toEqual(['mut.square_exponent']);
    expect(d.text).toContain('«Le carré d’une puissance»');
    expect(d.text).toContain('this exercise');
    expect(d.text).toContain('his line: (e^x)^2=e^(x^2)');
    expect(d.text).toContain('fixed later: (e^x)^2=e^(2x)');
    expect(d.text).toContain('new');

    const both = errorsDigest(log, {
      skills: ['exp-rules', 'tree-path'],
      exerciseId: 'ex-a',
      facts,
    });
    expect(both.ids).toEqual(['mut.adds_along_path', 'mut.square_exponent']);
    expect(both.text).toContain('another exercise');
  });

  it('says nothing when no error is on these skills', () => {
    const log: ErrorLog = {
      v: 1,
      entries: {
        x: { id: 'x', seen: [seen(1, 'ex-a', '1+1')], practice: [] },
      },
    };
    expect(
      errorsDigest(log, { skills: ['exp-rules'], exerciseId: 'ex-a', facts }),
    ).toEqual({ text: '', ids: [] });
  });

  it('keeps at most a few errors', () => {
    const entries: ErrorLog['entries'] = {};
    for (let i = 0; i < 9; i++) {
      entries[`e${i}`] = {
        id: `e${i}`,
        seen: [seen(i, 'ex-a', `${i}+${i}`)],
        practice: [],
      };
    }
    const d = errorsDigest(
      { v: 1, entries },
      {
        skills: ['s'],
        exerciseId: 'ex-a',
        facts: () => ({ title: 't', skillId: 's' }),
      },
    );
    expect(d.ids).toHaveLength(ERRORS_DIGEST_MAX);
    expect(d.ids[0]).toBe('e8');
  });
});
