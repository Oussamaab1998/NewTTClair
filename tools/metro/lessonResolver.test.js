const path = require('node:path');

const { dropDownloadedLessons, releaseSwaps } = require('./lessonResolver');

const ROOT = path.join(__dirname, '..', '..');
const file = rel => path.join(ROOT, rel);
const next = jest.fn((_c, name) => ({
  type: 'sourceFile',
  filePath: file(name),
}));
const resolve = dropDownloadedLessons(next);

describe('release bundles leave out the downloaded lessons (BACKEND_PLAN §6.11)', () => {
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
    ).toBe(file('src/content/papers/empty-list.json'));
    expect(
      resolve({ dev: false }, 'src/content/help/bac2026c-ex2.json', 'ios')
        .filePath,
    ).toBe(file('src/content/papers/none.json'));
    expect(
      resolve({ dev: false }, 'src/content/trips.bac2026c-ex2.json', 'ios')
        .filePath,
    ).toBe(file('src/content/papers/none.json'));
  });

  it('debug bundles, other exercises and BUNDLE_ALL_LESSONS=1 keep the file', () => {
    expect(resolve({ dev: true }, lesson, 'ios').filePath).toBe(file(lesson));
    const other = 'src/content/exercises/3s-se-probabilites-ex1.json';
    expect(resolve({ dev: false }, other, 'ios').filePath).toBe(file(other));
    process.env.BUNDLE_ALL_LESSONS = '1';
    expect(resolve({ dev: false }, lesson, 'ios').filePath).toBe(file(lesson));
  });

  it('lists every pilot exercise once', () => {
    const papers = [...releaseSwaps().values()].filter(
      p => !/(empty-list|none)\.json$/.test(p),
    );
    expect(papers.length).toBe(new Set(papers).size);
    expect(papers.length).toBeGreaterThanOrEqual(41);
  });
});
