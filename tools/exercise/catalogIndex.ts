/**
 * Writes src/app/catalogIndex.generated.json: one summary per exercise of
 * the catalog (src/app/catalogSummary.ts), so the app lists its exercises
 * without loading them at launch (docs/PERFORMANCE.md).
 *
 *   npm run catalog:index            write it
 *   npm run catalog:index -- --check exit 1 when it is out of date
 *
 * `npm run new-exercise -- <id> --register` runs it; catalogSummary.test.ts
 * fails when it is out of date.
 */
import fs from 'fs';
import path from 'path';

import { CATALOG } from '../../src/app/exercises';
import { summarize } from '../../src/app/catalogSummary';

export const INDEX_FILE = path.join(
  __dirname,
  '..',
  '..',
  'src',
  'app',
  'catalogIndex.generated.json',
);

/** The file's text for the catalog as it is now. */
export function catalogIndexText(): string {
  const index = Object.fromEntries(
    CATALOG.map(e => [e.id, summarize(e.result)]),
  );
  return `${JSON.stringify(index, null, 2)}\n`;
}

if (require.main === module) {
  const text = catalogIndexText();
  const now = fs.existsSync(INDEX_FILE)
    ? fs.readFileSync(INDEX_FILE, 'utf8')
    : '';
  const rel = path.relative(process.cwd(), INDEX_FILE);
  if (process.argv.includes('--check')) {
    if (now !== text) {
      console.error(`${rel} is out of date: run npm run catalog:index`);
      process.exit(1);
    }
    console.log(`${rel} is up to date.`);
  } else if (now === text) {
    console.log(`${rel} is up to date.`);
  } else {
    fs.writeFileSync(INDEX_FILE, text);
    console.log(`${rel} written (${CATALOG.length} exercises).`);
  }
}
