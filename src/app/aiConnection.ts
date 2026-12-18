/**
 * How the app reaches the AI, in one place (docs/BACKEND_PLAN.md §5, §6.12).
 * - Release builds: our Supabase function `ai` (no key in the app,
 *   CLAUDE.md rule 3), with the student's access token. The server counts
 *   what he spends; the phone's month budget is a view of its numbers.
 * - Debug builds: the local key (src/config/llmLocal.generated.ts), as
 *   before, unless `-devAi server` picks the function.
 * The help («Demande au prof»), the teacher, the board's moves, the AI-led
 * tutor and the planner (appLlm.ts, `plannerServerTransport`) use it.
 * Money caps are the server's on its route; the phone keeps only limits per
 * question, session or day count (docs/BACKEND_PLAN.md §6.12).
 */
import { localLlmConfig } from '../config/llm';
import {
  GUEST_MONTHLY_USD,
  AI_MONTHLY_USD,
  storeBudget,
  type AiBudget,
} from '../ai/budget/monthly';
import { saveServerSpend, serverBudget } from '../ai/budget/serverBudget';
import type { MessagesTransport } from '../ai/transport/messagesApi';
import {
  aiAccessToken,
  hasAiAccessTokenSource,
  setAiAccessTokenSource,
  setAiPhoneKeySource,
} from '../ai/transport/serverAuth';
import { createServerTransport } from '../ai/transport/serverTransport';
import { deviceId } from '../account/state';
import { accessToken } from '../backend';
import { appStore } from '../storage/appStore';
import type { KeyValueStore } from '../storage/kv';
import type * as DevLaunch from './dev/launch';

/** Debug builds only; Metro drops this require in release (`__DEV__` false). */
const devLaunch: typeof DevLaunch | null = __DEV__
  ? (require('./dev/launch') as typeof DevLaunch)
  : null;

// The guest login (src/backend) gives the session token the server checks.
setAiAccessTokenSource(accessToken);
// This phone's key (the same after a reinstall): a guest's AI month counts per phone.
setAiPhoneKeySource(() => deviceId(appStore()));

export type AiRoute = 'server' | 'local';

export function aiRoute(): AiRoute {
  if (!__DEV__) {
    return 'server';
  }
  return devLaunch?.devAiAtLaunch() === 'server' ? 'server' : 'local';
}

let shared: MessagesTransport | null = null;

/** One server transport for the app; each answer updates the spend view. */
function serverTransport(): MessagesTransport {
  shared ??= createServerTransport({
    token: aiAccessToken,
    onSpend: s => saveServerSpend(appStore(), s),
  });
  return shared;
}

/**
 * What `liveAi`, `liveTeacher` and `liveHelp` take: the local key (debug), or
 * the server transport and no key. With neither, those stay off.
 */
let planner: MessagesTransport | null = null;

/**
 * The planner's way to the server, or null (local route, or no session
 * source yet). No retries: the planner has 5 s and the rules answer meanwhile.
 */
export function plannerServerTransport(): MessagesTransport | null {
  if (aiRoute() !== 'server' || !hasAiAccessTokenSource()) {
    return null;
  }
  planner ??= createServerTransport({
    token: aiAccessToken,
    onSpend: s => saveServerSpend(appStore(), s),
    maxRetries: 0,
  });
  return planner;
}

export function aiConnection(): {
  apiKey: string;
  transport?: MessagesTransport;
} {
  if (aiRoute() === 'server') {
    return hasAiAccessTokenSource()
      ? { apiKey: '', transport: serverTransport() }
      : { apiKey: '' };
  }
  return { apiKey: localLlmConfig().anthropicApiKey };
}

/** A transport for the callers that take one directly (the AI-led tutor), or null. */
export function aiTransportOrNull(
  direct: (apiKey: string) => MessagesTransport,
): MessagesTransport | null {
  const c = aiConnection();
  return c.transport ?? (c.apiKey.length > 0 ? direct(c.apiKey) : null);
}

/**
 * The AI can be called at all: a key (local route), or a way to get his
 * session token (server route; until the backend registers one, no AI).
 */
export function aiAvailable(): boolean {
  const c = aiConnection();
  return c.transport !== undefined || c.apiKey.length > 0;
}

/**
 * His month's AI budget: the server's numbers on the server route, else the
 * phone's ledgers (a guest under the account lock has less).
 */
export function aiBudget(store: KeyValueStore, guest: boolean): AiBudget {
  return aiRoute() === 'server'
    ? serverBudget(store)
    : storeBudget(store, {
        monthlyUsd: guest ? GUEST_MONTHLY_USD : AI_MONTHLY_USD,
      });
}
