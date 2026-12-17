const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const RELEASE_LIST = path.join(
  ROOT,
  'src',
  'content',
  'papers',
  'release.json',
);

let swaps = null;

/** File in the app → what release bundles put there (src/content/papers/release.json). */
function releaseSwaps() {
  if (!swaps) {
    const list = JSON.parse(fs.readFileSync(RELEASE_LIST, 'utf8')).swaps;
    swaps = new Map(
      Object.entries(list).map(([from, to]) => [
        path.join(ROOT, from),
        path.join(ROOT, to),
      ]),
    );
  }
  return swaps;
}

/**
 * Release (non-dev) bundles leave out the lessons that are downloaded
 * (docs/BACKEND_PLAN.md §6.11): an exercise's file becomes its paper, its
 * misconceptions an empty list, its help and maps `null`. Debug bundles,
 * Jest and the tools read every file. BUNDLE_ALL_LESSONS=1 keeps every
 * lesson in a release bundle (a build that must work offline).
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
    const to = releaseSwaps().get(path.resolve(resolved.filePath));
    return to ? { type: 'sourceFile', filePath: to } : resolved;
  };
}

module.exports = { dropDownloadedLessons, releaseSwaps, RELEASE_LIST };
