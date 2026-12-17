const path = require('node:path');

const {
  dropDownloadedLessons,
  releaseSwapFor,
  EMPTY_LIST,
  NONE,
} = require('./lessonResolver');

const ROOT = path.join(__dirname, '..', '..');
const file = rel => path.join(ROOT, rel);
const next = jest.fn((_c, name) => ({
  type: 'sourceFile',
  filePath: file(name),
}));
const resolve = dropDownloadedLessons(next);

describe('release bundles leave out every lesson (BACKEND_PLAN §6.11, §6.12 «Every class»)', () => {
  afterEach(() => {
    delete process.env.BUNDLE_ALL_LESSONS;
  });

  const lesson = 'src/content/exercises/bac2026c-ex2.json';

  it('release: the exercise becomes its paper, the rest empty', () => {
    expect(resolve({ dev: false }, lesson, 'ios').filePath).toBe(
      file('src/content/papers/bac2026c-ex2.json'),
    );
    expect(
      resolve(
        { dev: false },
        'src/content/exercises/bac2026c-ex2.misconceptions.json',
        'ios',
      ).filePath,
    ).toBe(EMPTY_LIST);
    for (const f of [
      'src/content/help/bac2026c-ex2.json',
      'src/content/trips.bac2026c-ex2.json',
      'src/content/trips.sc-ex2.json',
      'src/content/notes/bac2026c-ex2.json',
    ]) {
      expect(resolve({ dev: false }, f, 'ios').filePath).toBe(NONE);
    }
  });

  it('a 1ère and a 3ème exercise too, not only the Bac Maths ones', () => {
    for (const id of ['1s-aff-1', '3s-se-probabilites-ex1']) {
      expect(
        resolve({ dev: false }, `src/content/exercises/${id}.json`, 'ios')
          .filePath,
      ).toBe(file(`src/content/papers/${id}.json`));
    }
  });

  it('debug bundles, other files and BUNDLE_ALL_LESSONS=1 keep the file', () => {
    expect(resolve({ dev: true }, lesson, 'ios').filePath).toBe(file(lesson));
    for (const other of [
      'src/content/curriculumMap.json',
      'src/content/skillMap.json',
      'src/i18n/fr.json',
      'src/content/papers/bac2026c-ex2.json',
    ]) {
      expect(resolve({ dev: false }, other, 'ios').filePath).toBe(file(other));
    }
    process.env.BUNDLE_ALL_LESSONS = '1';
    expect(resolve({ dev: false }, lesson, 'ios').filePath).toBe(file(lesson));
  });

  it('an exercise without its paper stops the release build', () => {
    expect(() =>
      releaseSwapFor(file('src/content/exercises/no-such-exercise.json')),
    ).toThrow(/npm run content:papers/);
  });
});
