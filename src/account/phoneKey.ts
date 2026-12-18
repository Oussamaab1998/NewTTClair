/**
 * This phone's key for the server (docs/BACKEND_PLAN.md §4, §6.12): the
 * one-phone rule of an account, the wrong-code tries, and a guest's AI month
 * counted per phone. It comes from our native module (src/native/
 * NativePhoneKey.ts): the same after a reinstall, hashed on the phone with
 * the app's salt, so the raw Keychain id / ANDROID_ID never leaves it.
 *
 * Never throws. Without the module (tests, an old build) or when it cannot
 * read the id, the caller falls back to the app's own random id.
 */
import NativePhoneKey from '../native/NativePhoneKey';

/** Not a secret: it only makes our key differ from any other app's hash of the same id. */
export const PHONE_KEY_SALT = 'mathclair.phone-key.v1';
/** Native keys start with this; the app's old random ids start with `d-`. */
export const PHONE_KEY_PREFIX = 'p1-';

const HEX64 = /^[0-9a-f]{64}$/;

type Source = { hashedId(salt: string): string | null } | null | undefined;

let cached: string | null | undefined;

/** `p1-` + 64 hex (67 characters, inside the server's 8 to 128), or null. */
export function readPhoneKey(source: Source): string | null {
  try {
    const h = source?.hashedId(PHONE_KEY_SALT);
    return typeof h === 'string' && HEX64.test(h)
      ? `${PHONE_KEY_PREFIX}${h}`
      : null;
  } catch {
    return null;
  }
}

/** This phone's native key, read once per start, or null. */
export function nativePhoneKey(): string | null {
  if (cached === undefined) {
    cached = readPhoneKey(NativePhoneKey);
  }
  return cached;
}

/** Tests only. */
export function resetPhoneKeyForTests(): void {
  cached = undefined;
}
