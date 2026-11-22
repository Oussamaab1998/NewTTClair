/**
 * `npm run check:formulas -- <theme | file.json>`: the checks of one
 * «Formules» theme file (docs/FORMULAS_FEED_PLAN.md, F1), in about a second,
 * naming each rule and its problem. With no argument it checks every file in
 * src/content/formulas (except the names list). Exit code 1 on any problem.
 */
import fs from 'node:fs';
import path from 'node:path';

import { checkThemeJson } from '../../src/formulas/checkFile';

const DIR = path.resolve(__dirname, '../../src/content/formulas');
/** Not a theme: the names-only list of stage F2. */
const NOT_THEMES = new Set(['list.json']);

function fileOf(arg: string): string {
  if (arg.endsWith('.json')) {
    return path.resolve(arg);
  }
  return path.join(DIR, `${arg}.json`);
}

const args = process.argv.slice(2).filter(a => a !== '--');
const files =
  args.length > 0
    ? args.map(fileOf)
    : fs
        .readdirSync(DIR)
        .filter(f => f.endsWith('.json') && !NOT_THEMES.has(f))
        .map(f => path.join(DIR, f));

let problems = 0;
for (const file of files) {
  const name = path.relative(process.cwd(), file);
  let issues: string[];
  try {
    issues = checkThemeJson(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch (e) {
    issues = [`cannot read: ${(e as Error).message}`];
  }
  problems += issues.length;
  console.log(issues.length === 0 ? `✓ ${name}` : `✗ ${name}`);
  for (const i of issues) {
    console.log(`  - ${i}`);
  }
}
console.log(problems === 0 ? 'All good.' : `${problems} problem(s).`);
process.exit(problems === 0 ? 0 : 1);
