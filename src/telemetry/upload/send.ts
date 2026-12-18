/**
 * The call to `public.ingest_events` (supabase/migrations/
 * 20261218200000_analytics_events.sql) and what its answer means for the
 * uploader. Never throws.
 */
import type { SendOutcome, UploadHeader } from './uploader';
import type { UploadEvent } from './filter';

/** The part of supabase-js the call needs. */
export interface RpcClient {
  rpc(
    fn: 'ingest_events',
    args: { header: UploadHeader; events: readonly UploadEvent[] },
  ): PromiseLike<{ data: unknown; error: unknown; status?: number }>;
}

/** Our reading of an answer: wait and try again, or the batch is refused. */
export function outcomeOf(r: {
  data: unknown;
  error: unknown;
  status?: number;
}): SendOutcome {
  if (r.error) {
    const status = r.status ?? 0;
    // No answer, the server busy or down, an expired token: try again later.
    if (
      status === 0 ||
      status === 401 ||
      status === 408 ||
      status === 429 ||
      status >= 500
    ) {
      return 'retry';
    }
    return 'refused';
  }
  const d = r.data as { ok?: unknown; reason?: unknown } | null;
  if (d && d.ok === true) {
    return 'ok';
  }
  if (d && d.ok === false && d.reason === 'rate') {
    return 'rate';
  }
  return 'retry';
}

export function rpcSender(client: () => RpcClient | null) {
  return async (
    header: UploadHeader,
    events: readonly UploadEvent[],
  ): Promise<SendOutcome> => {
    try {
      const c = client();
      if (!c) {
        return 'retry';
      }
      return outcomeOf(await c.rpc('ingest_events', { header, events }));
    } catch {
      return 'retry';
    }
  };
}
