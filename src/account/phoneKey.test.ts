import { memoryStore } from '../storage/kv';
import {
  PHONE_KEY_PREFIX,
  PHONE_KEY_SALT,
  nativePhoneKey,
  readPhoneKey,
  resetPhoneKeyForTests,
} from './phoneKey';
import { DEVICE_KEY, deviceId } from './state';

const HEX = 'a'.repeat(32) + '0123456789abcdef'.repeat(2);

describe('the phone key from the native module', () => {
  it('asks with the app salt and returns p1- + 64 hex', () => {
    const asked: string[] = [];
    const key = readPhoneKey({
      hashedId: salt => {
        asked.push(salt);
        return HEX;
      },
    });
    expect(asked).toEqual([PHONE_KEY_SALT]);
    expect(key).toBe(`${PHONE_KEY_PREFIX}${HEX}`);
    expect(key).toHaveLength(67);
  });

  it('no module, null, a bad shape or a throw: null, never a crash', () => {
    expect(readPhoneKey(null)).toBeNull();
    expect(readPhoneKey({ hashedId: () => null })).toBeNull();
    expect(readPhoneKey({ hashedId: () => 'not-hex' })).toBeNull();
    expect(readPhoneKey({ hashedId: () => HEX.toUpperCase() })).toBeNull();
    expect(
      readPhoneKey({
        hashedId: () => {
          throw new Error('keychain');
        },
      }),
    ).toBeNull();
  });

  it('in Jest there is no native module: null', () => {
    resetPhoneKeyForTests();
    expect(nativePhoneKey()).toBeNull();
  });
});

describe('deviceId: the key the app sends', () => {
  const native = `${PHONE_KEY_PREFIX}${HEX}`;

  it('a fresh install uses the native key and stores nothing', () => {
    const store = memoryStore();
    expect(deviceId(store, () => native)).toBe(native);
    expect(store.getString(DEVICE_KEY)).toBeUndefined();
  });

  it('after a reinstall (the store is empty again) the key is the same', () => {
    const first = deviceId(memoryStore(), () => native);
    const again = deviceId(memoryStore(), () => native);
    expect(again).toBe(first);
  });

  it('an install that already has its old random id keeps it (nobody signed out)', () => {
    const store = memoryStore();
    store.set(DEVICE_KEY, 'd-old-random-id');
    expect(deviceId(store, () => native)).toBe('d-old-random-id');
  });

  it('without the native key: a random id, made once and kept', () => {
    const store = memoryStore();
    const a = deviceId(store, () => null);
    expect(a).toMatch(/^d-/);
    expect(deviceId(store, () => native)).toBe(a);
  });

  it('a damaged stored id (too short) is not used', () => {
    const store = memoryStore();
    store.set(DEVICE_KEY, 'x');
    expect(deviceId(store, () => native)).toBe(native);
  });
});
