const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const CONTENT = path.join(ROOT, 'src', 'content');
const PAPERS = path.join(CONTENT, 'papers');
const EMPTY_LIST = path.join(PAPERS, 'empty-list.json');
const NONE = path.join(PAPERS, 'none.json');

/**
 * What a release bundle puts in place of a lesson file, or null for any
 * other file (docs/BACKEND_PLAN.md §6.11, §6.12 «Every class»). Every lesson is
 * downloaded, so the rule follows the folders, not a list:
 *
 *   src/content/exercises/<id>.json                → src/content/papers/<id>.json
 *   src/content/exercises/<id>.misconceptions.json → []
 *   src/content/help/<id>.json                     → null
 *   src/content/trips.<name>.json                  → null
 *   src/content/notes/<id>.json                    → null
 *
 * An exercise with no paper file stops the build: a release never ships a
 * card without its paper (run `npm run content:papers`).
 */
function releaseSwapFor(filePath) {
  const file = path.resolve(filePath);
  const dir = path.dirname(file);
  const base = path.basename(file);
  if (!base.endsWith('.json')) {
    return null;
  }
  if (dir === path.join(CONTENT, 'exercises')) {
    if (base.endsWith('.misconceptions.json')) {
      return EMPTY_LIST;
    }
    const paper = path.join(PAPERS, base);
    if (!fs.existsSync(paper)) {
      throw new Error(
        `No paper file for ${path.relative(ROOT, file)} (${path.relative(
          ROOT,
          paper,
        )}): run npm run content:papers before a release build.`,
      );
    }
    return paper;
  }
  if (
    dir === path.join(CONTENT, 'help') ||
    dir === path.join(CONTENT, 'notes') ||
    (dir === CONTENT && /^trips\..+\.json$/.test(base))
  ) {
    return NONE;
  }
  return null;
}

/**
 * Release (non-dev) bundles leave out every lesson (docs/BACKEND_PLAN.md
 * §6.11, §6.12 «Every class»): an exercise's file becomes its paper, its misconceptions
 * an empty list, its help, maps and tutor notes `null`. Debug bundles, Jest
 * and the tools read every file. BUNDLE_ALL_LESSONS=1 keeps every lesson in
 * a release bundle (a build that must work offline).
 */
function dropDownloadedLessons(next) {
  return (context, moduleName, platform) => {
    const resolved = next(context, moduleName, platform);
    if (
      context.dev ||
      process.env.BUNDLE_ALL_LESSONS === '1' ||
      resolved.type !== 'sourceFile'
    ) {
      return resolved;
    }
    const to = releaseSwapFor(resolved.filePath);
    return to ? { type: 'sourceFile', filePath: to } : resolved;
  };
}

module.exports = { dropDownloadedLessons, releaseSwapFor, EMPTY_LIST, NONE };
