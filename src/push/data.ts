/**
 * What a push carries (docs/PUSH_PLAN.md §2): only ids, written by the
 * `push-send` Edge Function (supabase/functions/push-send/logic.ts
 * `fcmMessage`): `{ nid, target, tid? }`. Anything else, or a malformed
 * value, is not ours: the tap then just opens the app.
 */
import { z } from 'zod';

export const PUSH_TARGETS = ['resume', 'home', 'chapter', 'exercise', 'code'] as const;
export type PushTarget = (typeof PUSH_TARGETS)[number];

export interface PushTap {
  notificationId: string;
  target: PushTarget;
  /** The chapter or exercise id (chapter / exercise only). */
  targetId: string | null;
}

const Uuid = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
const TargetId = z.string().regex(/^[A-Za-z0-9._:-]{1,100}$/);

const PushDataSchema = z
  .object({
    nid: Uuid,
    target: z.enum(PUSH_TARGETS),
    tid: TargetId.optional(),
  })
  .refine(d => (d.target === 'chapter' || d.target === 'exercise') === (d.tid !== undefined));

/** The tap's data, or null when it is not one of our pushes. */
export function parsePushData(data: unknown): PushTap | null {
  const r = PushDataSchema.safeParse(data);
  if (!r.success) {
    return null;
  }
  return {
    notificationId: r.data.nid.toLowerCase(),
    target: r.data.target,
    targetId: r.data.tid ?? null,
  };
}
