/**
 * The e-mail or the phone number he signs in with. A phone account uses a
 * hidden e-mail-like login on the server (Firebase has no phone + password
 * sign-in, D95): `21698123456@tel.tteclair.app`, never shown.
 */
import type { Identifier } from './types';

/** Tunisian numbers: 8 digits after +216. */
const PHONE = /^\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_LOGIN_DOMAIN = 'tel.tteclair.app';

/** What he typed in the e-mail field, or null when it is not an e-mail. */
export function parseEmail(typed: string): Identifier | null {
  const email = typed.trim().toLowerCase();
  return EMAIL.test(email) && !email.endsWith(`@${PHONE_LOGIN_DOMAIN}`)
    ? { kind: 'email', email }
    : null;
}

/** What he typed after +216 (spaces, dots and a leading +216 or 00216 accepted), or null. */
export function parsePhone(typed: string): Identifier | null {
  let digits = typed.replace(/[\s.()-]/g, '');
  digits = digits.replace(/^(\+216|00216)/, '');
  return PHONE.test(digits) ? { kind: 'phone', phone: digits } : null;
}

/** The login the server keeps. */
export function loginOf(id: Identifier): string {
  return id.kind === 'email'
    ? id.email
    : `216${id.phone}@${PHONE_LOGIN_DOMAIN}`;
}

/** What the profile shows: `s•••@gmail.com`, `+216 •• ••• 456`. */
export function maskIdentifier(id: Identifier): string {
  if (id.kind === 'phone') {
    return `+216 •• ••• ${id.phone.slice(-3)}`;
  }
  const [name = '', domain = ''] = id.email.split('@');
  return `${name.slice(0, 1)}•••@${domain}`;
}

/** `98123456` → `98 123 456` (as far as it goes). */
export function formatPhone(digits: string): string {
  const d = digits.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5)].filter(Boolean).join(' ');
}
