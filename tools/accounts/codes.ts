/**
 * `npm run codes:create -- --count 20 --months 12 --batch "Librairie X, Sfax, lot 3"`
 *
 * Makes new activation codes (docs/ACCOUNTS_PLAN.md §4, docs/BACKEND_PLAN.md
 * §3): writes their hashes to the `codes` table on Supabase and prints the
 * codes, once, for you to send. The codes themselves are kept nowhere: copy
 * them from the terminal when they are printed.
 *
 * Options:
 *   --count N            how many codes (1 to 2000)
 *   --months 6|12        how long the access lasts from the day it is used
 *   --batch "label"      your label (never shown in the app); Studio shows
 *                        each batch and who used its codes
 *   --use-before DATE    optional: a code not used by that day (2027-12-31)
 *                        is refused as expired
 *   --dry-run            prints example codes, sends nothing, reads no key
 *
 * The key: the project's secret key on one line of `.env.supabase.local` at
 * the repo's root (`SUPABASE_SECRET_KEY=…`, the same file as
 * `npm run content:upload`; git ignores it). This script never prints or
 * logs the key and sends it only to the project's own address.
 */
import fs from 'node:fs';
import path from 'node:path';

import { SUPABASE_URL } from '../../src/config/supabase';
import { ROOT } from '../exercise/files';
import { codeRows, makeCodes, parseCodesArgs } from './codesLib';

const KEY_FILE = path.join(ROOT, '.env.supabase.local');
const KEY_NAMES = ['SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];

/** The key, read from the file; null (with the reason printed) when absent. Never printed. */
function readKey(): string | null {
  if (!fs.existsSync(KEY_FILE)) {
    console.error(
      '✗ No .env.supabase.local. Create it yourself (git ignores it), with one line:\n' +
        '    SUPABASE_SECRET_KEY=<the secret key from Supabase: Settings > API Keys>\n' +
        '  Never paste the key in a chat or a commit.',
    );
    return null;
  }
  for (const line of fs.readFileSync(KEY_FILE, 'utf8').split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && KEY_NAMES.includes(m[1]!)) {
      const value = m[2]!.replace(/^(['"])(.*)\1$/, '$2');
      if (value.length > 20) {
        return value;
      }
    }
  }
  console.error(
    `✗ .env.supabase.local has no ${KEY_NAMES.join(
      ' or ',
    )}=… line (or it is empty).`,
  );
  return null;
}

async function main(argv: string[]): Promise<number> {
  const parsed = parseCodesArgs(argv);
  if (!parsed.ok) {
    console.error('✗ ' + parsed.errors.join('\n✗ '));
    console.error(
      '\nExample: npm run codes:create -- --count 20 --months 12 --batch "Librairie X, Sfax, lot 3"',
    );
    return 2;
  }
  const { opts } = parsed;
  const codes = makeCodes(opts.count);
  if (opts.dryRun) {
    console.log(
      `Dry run: ${opts.count} codes of ${opts.months} months, batch «${opts.batch}»` +
        (opts.useBefore ? `, to use before ${opts.useBefore}` : '') +
        '. Nothing sent; these codes do NOT work:',
    );
    console.log(codes.join('\n'));
    return 0;
  }
  const key = readKey();
  if (!key) {
    return 1;
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/codes`, {
    method: 'POST',
    headers: {
      apikey: key,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(codeRows(codes, opts)),
  });
  if (!res.ok) {
    // Supabase's answer names the problem; it never holds the key.
    const text = (await res.text()).slice(0, 400);
    console.error(`✗ Supabase refused the codes (HTTP ${res.status}): ${text}`);
    console.error('  Nothing was written; no code above is valid.');
    return 1;
  }
  console.log(
    `✓ ${opts.count} codes written to Supabase: ${opts.months} months each, batch «${opts.batch}»` +
      (opts.useBefore ? `, to use before ${opts.useBefore}` : '') +
      '.\n  Copy them now: they are not kept anywhere else.\n',
  );
  console.log(codes.join('\n'));
  return 0;
}

main(process.argv.slice(2)).then(
  code => process.exit(code),
  e => {
    console.error(`✗ ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  },
);
