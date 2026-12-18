/**
 * Where the AI server transport gets the student's Supabase access token
 * (docs/BACKEND_PLAN.md §6.12). The backend module (guest login, src/backend)
 * registers its `accessToken()` here at start-up; until it does, the server
 * route has no token and the AI is off on that route (nothing breaks: the
 * prepared help stays).
 *
 * The token is a short-lived session token, never an AI key: the key stays
 * on the server (CLAUDE.md rule 3).
 */

/** Resolves to the current access token, or null when not signed in. */
export type AccessTokenSource = () => Promise<string | null>;

let source: AccessTokenSource | null = null;

export function setAiAccessTokenSource(fn: AccessTokenSource | null): void {
  source = fn;
}

export const hasAiAccessTokenSource = (): boolean => source !== null;

/** The token, or null (no source, not signed in, or the source threw). */
export async function aiAccessToken(): Promise<string | null> {
  if (!source) {
    return null;
  }
  try {
    const t = await source();
    return typeof t === 'string' && t.length > 0 ? t : null;
  } catch {
    return null;
  }
}

/**
 * This phone's key for the server (src/account/phoneKey.ts), sent as
 * `x-phone-key`: a guest's AI month is then also counted per phone, so a
 * reinstall gives no new allowance (docs/BACKEND_PLAN.md §4, §6.12). A salted
 * hash, never the raw device id. The app registers it at start-up.
 */
export type PhoneKeySource = () => string | null;

let phoneSource: PhoneKeySource | null = null;

export function setAiPhoneKeySource(fn: PhoneKeySource | null): void {
  phoneSource = fn;
}

/** The phone key, or null (no source, or the source threw). */
export function aiPhoneKey(): string | null {
  try {
    const k = phoneSource?.() ?? null;
    return typeof k === 'string' && /^[A-Za-z0-9_-]{8,128}$/.test(k)
      ? k
      : null;
  } catch {
    return null;
  }
}
