/**
 * The activation code as he types it (section 4 of docs/ACCOUNTS_PLAN.md):
 * 8 characters in two groups, `K7QM-4XPR`, from letters and digits that
 * cannot be confused (no 0/O, no 1/I/L). Lower case, spaces and the dash are
 * accepted. Only its shape is checked here; whether it exists is the
 * server's to say.
 */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const CODE_LENGTH = 8;

const ALLOWED = new RegExp(`^[${CODE_ALPHABET}]*$`);

/** What he typed, upper case, without spaces or dashes (at most 8 characters). */
export function normalizeCode(typed: string): string {
  return typed
    .toUpperCase()
    .replace(/[\s-]+/g, '')
    .slice(0, CODE_LENGTH);
}

/** A whole code of the right shape (8 characters of the alphabet). */
export function isCodeShape(code: string): boolean {
  const c = normalizeCode(code);
  return c.length === CODE_LENGTH && ALLOWED.test(c);
}

/** The characters he typed that no code holds (0, O, 1, I, L…), to tell him at once. */
export function badCodeChars(typed: string): string[] {
  const c = normalizeCode(typed);
  return [...new Set([...c].filter(ch => !CODE_ALPHABET.includes(ch)))];
}

/** `K7QM4XPR` → `K7QM-4XPR` (as far as it goes). */
export function formatCode(typed: string): string {
  const c = normalizeCode(typed);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}
