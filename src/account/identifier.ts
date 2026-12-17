/**
 * The e-mail or the pseudo he signs in with (docs/BACKEND_PLAN.md §2: no
 * phone number). A pseudo account uses a hidden e-mail-like login on the
 * server, `ali_23@<PSEUDO_LOGIN_DOMAIN>`, never shown and never sent mail.
 */
import { PSEUDO_LOGIN_DOMAIN } from '../config/accounts';
import type { Identifier } from './types';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * 3 to 20 letters, digits, `.` or `_`; starts and ends with a letter or a
 * digit, no `..` (it must stay a valid e-mail name). Upper and lower case
 * are the same pseudo.
 */
const PSEUDO = /^[a-z0-9](?:[a-z0-9._]{1,18})[a-z0-9]$/;
export const PSEUDO_MIN = 3;
export const PSEUDO_MAX = 20;

/** What he typed in the e-mail field, or null when it is not an e-mail. */
export function parseEmail(typed: string): Identifier | null {
  const email = typed.trim().toLowerCase();
  return EMAIL.test(email) && !email.endsWith(`@${PSEUDO_LOGIN_DOMAIN}`)
    ? { kind: 'email', email }
    : null;
}

/** What he typed in the pseudo field (spaces around it dropped, any case), or null. */
export function parsePseudo(typed: string): Identifier | null {
  const pseudo = typed.trim().toLowerCase();
  return PSEUDO.test(pseudo) && !pseudo.includes('..')
    ? { kind: 'pseudo', pseudo }
    : null;
}

/** The login the server keeps. */
export function loginOf(id: Identifier): string {
  return id.kind === 'email' ? id.email : `${id.pseudo}@${PSEUDO_LOGIN_DOMAIN}`;
}

/** Back from the server's login (null: not one of ours). */
export function identifierOfLogin(login: string): Identifier | null {
  const l = login.trim().toLowerCase();
  const suffix = `@${PSEUDO_LOGIN_DOMAIN}`;
  if (l.endsWith(suffix)) {
    return parsePseudo(l.slice(0, -suffix.length));
  }
  return parseEmail(l);
}

/** What the profile shows: `s•••@gmail.com`; a pseudo as it is (it is not secret). */
export function maskIdentifier(id: Identifier): string {
  if (id.kind === 'pseudo') {
    return id.pseudo;
  }
  const [name = '', domain = ''] = id.email.split('@');
  return `${name.slice(0, 1)}•••@${domain}`;
}
