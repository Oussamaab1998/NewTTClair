/**
 * Accounts on Supabase (docs/BACKEND_PLAN.md §2).
 *
 * A pseudo account signs in with a hidden e-mail `<pseudo>@<this domain>`,
 * never shown and never sent mail. The domain must be one the owner owns, so
 * no mail (a password reset asked by someone else) can ever reach a stranger.
 *
 * PLACEHOLDER: the owner has not named his domain yet (BACKEND_PLAN §11 q3;
 * default `u.mathclair.app` if he owns `mathclair.app`). `.invalid` is a
 * reserved name that can never be anyone's domain. Change it before the
 * first real student makes a pseudo account: logins made with it would have
 * to be moved by hand.
 */
export const PSEUDO_LOGIN_DOMAIN = 'u.mathclair-placeholder.invalid';
