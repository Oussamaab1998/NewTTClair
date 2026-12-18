/**
 * The `push-send` Edge Function's rules (supabase/functions/push-send/logic.ts).
 * If one of these fails after a change, deploy the function again
 * (docs/PUSH_PLAN.md §2).
 */
import {
  b64url,
  classifyFcm,
  deadTokens,
  fcmMessage,
  jwtSigningInput,
  mapLimit,
  parseServiceAccount,
  pemToPkcs8,
  studentResults,
  TTL_SECONDS,
  type PushItem,
} from '../../supabase/functions/push-send/logic';

const SA = {
  type: 'service_account',
  project_id: 'mathclair-test',
  client_email: 'firebase-adminsdk@mathclair-test.iam.gserviceaccount.com',
  private_key: '-----BEGIN PRIVATE KEY-----\nAAEC\n-----END PRIVATE KEY-----\n',
};

const item = (over: Partial<PushItem> = {}): PushItem => ({
  n: '11111111-1111-1111-1111-111111111111',
  u: '22222222-2222-2222-2222-222222222222',
  token: 'tok-0000000000000000000000',
  platform: 'android',
  title: 'Nouveau',
  body: 'Un exercice',
  target: 'chapter',
  tid: '4s-m-ln',
  ...over,
});

describe('parseServiceAccount', () => {
  it('reads the pasted JSON and its base64', () => {
    expect(parseServiceAccount(JSON.stringify(SA))?.project_id).toBe('mathclair-test');
    expect(parseServiceAccount(btoa(JSON.stringify(SA)))?.client_email).toBe(SA.client_email);
  });
  it('refuses missing or wrong secrets', () => {
    expect(parseServiceAccount(undefined)).toBeNull();
    expect(parseServiceAccount('  ')).toBeNull();
    expect(parseServiceAccount('{"project_id":"x"}')).toBeNull();
    expect(parseServiceAccount('not json')).toBeNull();
  });
});

describe('fcmMessage', () => {
  it('carries the text and only ids', () => {
    const m = fcmMessage(item(), 1_000_000) as { message: Record<string, any> };
    expect(m.message.token).toBe('tok-0000000000000000000000');
    expect(m.message.notification).toEqual({ title: 'Nouveau', body: 'Un exercice' });
    expect(m.message.data).toEqual({
      nid: '11111111-1111-1111-1111-111111111111',
      target: 'chapter',
      tid: '4s-m-ln',
    });
    expect(Object.keys(m.message.data)).not.toContain('u');
    expect(m.message.android.ttl).toBe(`${TTL_SECONDS}s`);
    expect(m.message.apns.headers['apns-expiration']).toBe(String(1000 + TTL_SECONDS));
  });
  it('leaves tid out when there is none', () => {
    const m = fcmMessage(item({ target: 'home', tid: null }), 0) as { message: any };
    expect(m.message.data).toEqual({ nid: item().n, target: 'home' });
  });
});

describe('classifyFcm', () => {
  it('reads Firebase answers', () => {
    expect(classifyFcm(200, { name: 'projects/x/messages/1' })).toBe('ok');
    expect(classifyFcm(404, { error: { status: 'NOT_FOUND' } })).toBe('dead');
    expect(
      classifyFcm(400, {
        error: {
          status: 'INVALID_ARGUMENT',
          details: [{ errorCode: 'UNREGISTERED' }],
          message: 'x',
        },
      }),
    ).toBe('dead');
    expect(
      classifyFcm(400, {
        error: {
          status: 'INVALID_ARGUMENT',
          message: 'The registration token is not a valid FCM registration token',
        },
      }),
    ).toBe('dead');
    expect(classifyFcm(400, { error: { status: 'INVALID_ARGUMENT', message: 'bad ttl' } })).toBe(
      'fail',
    );
    expect(classifyFcm(429, null)).toBe('retry');
    expect(classifyFcm(503, null)).toBe('retry');
    expect(classifyFcm(401, { error: { status: 'UNAUTHENTICATED' } })).toBe('fail');
  });
});

describe('studentResults and deadTokens', () => {
  it('a student is reached when one phone took it', () => {
    const items = [
      item({ token: 'tok-a1-00000000000000000' }),
      item({ token: 'tok-a2-00000000000000000' }),
      item({ u: 'other', token: 'tok-b1-00000000000000000' }),
    ];
    const res = studentResults(items, ['dead', 'ok', 'fail']);
    expect(res).toEqual([
      { n: item().n, u: item().u, ok_tokens: 1 },
      { n: item().n, u: 'other', ok_tokens: 0 },
    ]);
    expect(deadTokens(items, ['dead', 'ok', 'fail'])).toEqual(['tok-a1-00000000000000000']);
  });
});

describe('the OAuth JWT', () => {
  it('asks only for Firebase messaging, for an hour', () => {
    const [h, c] = jwtSigningInput(parseServiceAccount(JSON.stringify(SA))!, 100).split('.');
    const dec = (s: string) =>
      JSON.parse(atob(s!.replace(/-/g, '+').replace(/_/g, '/')));
    expect(dec(h!)).toEqual({ alg: 'RS256', typ: 'JWT' });
    expect(dec(c!)).toEqual({
      iss: SA.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: 100,
      exp: 3700,
    });
  });
  it('base64url has no padding and no + /', () => {
    expect(b64url(new Uint8Array([251, 255, 191]))).toBe('-_-_');
  });
  it('reads the PEM key, real or with escaped line ends', () => {
    expect([...pemToPkcs8(SA.private_key)]).toEqual([0, 1, 2]);
    expect([...pemToPkcs8(SA.private_key.replace(/\n/g, '\\n'))]).toEqual([0, 1, 2]);
  });
});

describe('mapLimit', () => {
  it('keeps the order and never runs more than the limit', async () => {
    let running = 0;
    let most = 0;
    const out = await mapLimit([1, 2, 3, 4, 5, 6, 7], 3, async x => {
      running++;
      most = Math.max(most, running);
      await new Promise(r => setTimeout(r, 1));
      running--;
      return x * 2;
    });
    expect(out).toEqual([2, 4, 6, 8, 10, 12, 14]);
    expect(most).toBeLessThanOrEqual(3);
  });
});
