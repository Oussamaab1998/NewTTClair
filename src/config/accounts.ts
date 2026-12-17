/**
 * Accounts on Supabase (docs/BACKEND_PLAN.md §2).
 *
 * A pseudo account signs in with a hidden e-mail `<pseudo>@<this domain>`,
 * never shown and never sent mail (the team resets a pseudo account's
 * password by hand). `.invalid` is reserved (RFC 2606): it can never be
 * anyone's domain, so no mail meant for a pseudo account can ever reach a
 * stranger. It stays when the owner buys a domain: that domain is for the
 * mail sender of real e-mail logins, not for pseudo logins.
 *
 * Never change it once real students have pseudo accounts: their logins
 * would have to be moved by hand (Supabase refuses to change the e-mail of
 * an account whose current address is `.invalid`, checked 2026-12-18).
 */
export const PSEUDO_LOGIN_DOMAIN = 'pseudo.mathclair.invalid';
