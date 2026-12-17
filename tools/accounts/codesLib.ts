/**
 * Activation codes for the owner's script (tools/accounts/codes.ts): made,
 * hashed and checked here, with no network, so Jest can test them.
 *
 * The hash must be the server's: `private.code_hash` in
 * supabase/migrations/20261217230000_accounts.sql is sha256 (hex) of the
 * code as the app normalises it (upper case, no spaces or dashes).
 */
import crypto from 'node:crypto';

import {
  CODE_ALPHABET,
  CODE_LENGTH,
  formatCode,
  isCodeShape,
  normalizeCode,
} from '../../src/account/code';

/** sha256 (hex) of the normalised code: the `codes.hash` column. */
export function codeHash(code: string): string {
  return crypto
    .createHash('sha256')
    .update(normalizeCode(code), 'utf8')
    .digest('hex');
}

/** `count` different new codes, `K7QM-4XPR`, from a strong random source. */
export function makeCodes(
  count: number,
  randomInt: (max: number) => number = max => crypto.randomInt(max),
): string[] {
  const made = new Set<string>();
  while (made.size < count) {
    let c = '';
    for (let i = 0; i < CODE_LENGTH; i++) {
      c += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
    }
    if (isCodeShape(c)) {
      made.add(formatCode(c));
    }
  }
  return [...made];
}

export interface CodesOptions {
  count: number;
  months: 6 | 12;
  batch: string;
  /** Last day a code can be used (end of that day, Tunisia), or null. */
  useBefore: string | null;
  dryRun: boolean;
}

export const MAX_COUNT = 2000;

/** The command line, or a list of what is wrong with it (in plain words). */
export function parseCodesArgs(
  argv: readonly string[],
): { ok: true; opts: CodesOptions } | { ok: false; errors: string[] } {
  const get = (name: string): string | undefined => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const errors: string[] = [];
  const count = Number(get('count'));
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) {
    errors.push(`--count: how many codes, 1 to ${MAX_COUNT}`);
  }
  const months = Number(get('months'));
  if (months !== 6 && months !== 12) {
    errors.push(
      '--months: 6 or 12 (how long the access lasts from the day it is used)',
    );
  }
  const batch = (get('batch') ?? '').trim();
  if (batch.length < 1 || batch.length > 120) {
    errors.push(
      '--batch: your label for this batch, for example "Librairie X, Sfax, lot 3"',
    );
  }
  const useBefore = get('use-before') ?? null;
  if (useBefore !== null && !/^\d{4}-\d{2}-\d{2}$/.test(useBefore)) {
    errors.push('--use-before: a date like 2027-12-31 (optional)');
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    opts: {
      count,
      months: months as 6 | 12,
      batch,
      useBefore,
      dryRun: argv.includes('--dry-run'),
    },
  };
}

/** The rows written to `codes` (the codes themselves are never sent). */
export function codeRows(codes: readonly string[], opts: CodesOptions) {
  return codes.map(c => ({
    hash: codeHash(c),
    months: opts.months,
    batch: opts.batch,
    // End of that day in Tunisia (UTC+1, no summer time).
    use_before: opts.useBefore ? `${opts.useBefore}T23:59:59+01:00` : null,
  }));
}
