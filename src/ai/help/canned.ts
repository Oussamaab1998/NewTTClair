/**
 * The free stand-in of the help call (debug builds, `-devHelp canned` and
 * `-devHelp slow`): waits a moment, then answers each button with a fixed
 * answer (a probability one, or an analysis one on a function question),
 * checked for its shape like a model's answer. No call, nothing spent.
 * Derja reviewed: false.
 */
import { verifyTeacher } from '../teacher/verify';
import type { TeacherBlockIn } from '../teacher/tool';
import type { HelpAi, HelpKind, HelpRequest } from './types';

const EXPLAIN: readonly TeacherBlockIn[] = [
  {
    type: 'ar',
    text: 'نفس الفكرة بطريقة أخرى: نقسمو الخدمة لخطوات صغار، وكل خطوة نكتبوها في سطر وحدها.',
  },
  {
    type: 'ar',
    text: 'قبل ما تكتب، قول بالكلام شنوّة تحب تلقى، ومن بعد اكتب الحساب اللي يوصّلك ليه.',
  },
  { type: 'math', latex: '\\frac{2}{4} = \\frac{1}{2}' },
  {
    type: 'ar',
    text: 'كيف المثال هذا: كل سطر يبسّط اللي قبلو، والقيمة ما تتبدّلش.',
  },
];

const EXAMPLE_PROBABILITY: readonly TeacherBlockIn[] = [
  { type: 'ar', text: 'ناخذو مثال صغير بأعدادنا:' },
  {
    type: 'fr',
    text: 'Un sac contient 2 boules rouges et 3 boules noires. On tire une boule.',
  },
  { type: 'math', latex: 'p(R) = \\frac{2}{5}' },
  { type: 'math', latex: 'p(N) = \\frac{3}{5}' },
  {
    type: 'ar',
    text: 'نفس الشي في التمرين متاعك: الحالات اللي تنفعنا على الحالات الكل.',
  },
];

const EXAMPLE_ANALYSIS: readonly TeacherBlockIn[] = [
  { type: 'ar', text: 'ناخذو la fonction هذي، ونعوّضو la variable بعكسها:' },
  { type: 'math', latex: '(-x)^{2} + 1 = x^{2} + 1' },
  {
    type: 'ar',
    text: 'النتيجة رجعت كيف ما كانت: إذن la fonction هذي paire.',
  },
  {
    type: 'ar',
    text: 'نفس الطريق في التمرين متاعك: عوّض، بسّط سطر بسطر، وقارن.',
  },
];

function blocksFor(kind: HelpKind, req: HelpRequest) {
  const input =
    kind === 'explain'
      ? EXPLAIN
      : req.context.verify.pack.domain === 'analysis'
      ? EXAMPLE_ANALYSIS
      : EXAMPLE_PROBABILITY;
  // Shape only: a fixed answer is not about his numbers.
  return verifyTeacher(input, null);
}

export function cannedHelp(o: { delayMs: number }): HelpAi {
  return (req, signal) =>
    new Promise(resolve => {
      const cancelled = {
        ok: false as const,
        reason: 'cancelled' as const,
        costUsd: 0,
        refusals: 0,
      };
      if (signal?.aborted) {
        resolve(cancelled);
        return;
      }
      const done = () => {
        signal?.removeEventListener('abort', stop);
        const v = blocksFor(req.kind, req);
        resolve(
          v.ok
            ? {
                ok: true,
                answer: {
                  blocks: v.blocks,
                  component: null,
                  model: req.model,
                  source: 'canned',
                  costUsd: 0,
                  refusals: 0,
                  ms: o.delayMs,
                },
              }
            : { ok: false, reason: 'refused', costUsd: 0, refusals: 1 },
        );
      };
      const stop = () => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', stop);
        resolve(cancelled);
      };
      const timer = setTimeout(done, o.delayMs);
      signal?.addEventListener('abort', stop);
    });
}
