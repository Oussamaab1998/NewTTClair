/**
 * Accounts (docs/ACCOUNTS_PLAN.md, D95): the student starts as a guest with
 * 3 open exercises; an activation code, checked by the server, comes with
 * an account (an e-mail or a pseudo, and a password: docs/BACKEND_PLAN.md
 * §2) and opens everything until its end date. One phone at a time per
 * account.
 */

/** How he signs in: an e-mail, or a pseudo (3 to 20 letters, digits, `.` or `_`). */
export type Identifier =
  | { kind: 'email'; email: string }
  | { kind: 'pseudo'; pseudo: string };

/** `open`: the 3 open exercises; `full`: everything, until `validUntil`. */
export interface Access {
  plan: 'open' | 'full';
  /** End of a full access (ms); null for `open`. */
  validUntil: number | null;
}

export const OPEN_ACCESS: Access = { plan: 'open', validUntil: null };

/** The signed-in account on this phone (no password, no token here). */
export interface Session {
  uid: string;
  kind: Identifier['kind'];
  /** What the profile shows: the e-mail partly hidden, or the pseudo. */
  display: string;
}

/** Why the server refused a code (the app says why, section 4 of the plan). */
export type CodeRefusal =
  | 'unknown'
  | 'used'
  | 'expired'
  | 'too_many'
  | 'offline';

export type CodeCheck =
  | { ok: true; validUntil: number }
  | { ok: false; reason: CodeRefusal };

/** Why signing in or creating an account failed. */
export type AuthRefusal =
  | 'wrong_credentials'
  | 'exists'
  | 'weak_password'
  | 'invalid_identifier'
  | 'other_device'
  | 'offline';

export type AuthResult =
  | { ok: true; session: Session; access: Access }
  | { ok: false; reason: AuthRefusal };

export type RedeemResult =
  | { ok: true; access: Access }
  | { ok: false; reason: CodeRefusal | 'signed_out' };

/** The minimum length of a password. */
export const PASSWORD_MIN = 8;
