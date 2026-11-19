/**
 * ChoiceProduct with more stages: the five uses of the approved mockup
 * (docs/exercises/3S-SE-DENOMBREMENT-EX2.md, «Each question's steps»), each
 * live and as a replay of a recorded state. Demo-only data, appended to the
 * probability demo screen; `choiceProductDemo.test.tsx` checks they validate.
 */
import type { DemoCase } from './ProbabilityDemoScreen';

/** The reading club of the exercise: 6 girls F1..F6 and 4 boys G1..G4. */
const CLUB = { groups: [{ label: 'F', count: 6 }, { label: 'G', count: 4 }] };

export const CHOICE_STAGES_CASES: readonly DemoCase[] = [
  {
    title: 'ChoiceProduct (dn2q1a twin: 2 roles among 4 members, 4 x 3 = 12, without repetition)',
    spec: {
      component: 'ChoiceProduct',
      props: {
        pool: { groups: [{ label: 'M', count: 4 }] },
        stages: [
          { title: { ar: [{ fr: 'président' }] }, from: 'all' },
          { title: { ar: [{ fr: 'secrétaire' }] }, from: 'all' },
        ],
        insight: {
          ar: [
            { ar: 'الـ' },
            { fr: 'président' },
            { ar: ' اللي اخترناه ما عادش ينجم يكون ' },
            { fr: 'secrétaire' },
            { ar: ': خيار أقل.' },
          ],
        },
      },
    },
    replay: { snapshot: { picks: [0, 2], mode: 'and', explored: 'done', open: null } },
  },
  {
    title: 'ChoiceProduct (dn2q1b: a girl president, a boy secretary, a treasurer among the 8 others, 6 x 4 x 8)',
    spec: {
      component: 'ChoiceProduct',
      props: {
        pool: CLUB,
        stages: [
          { title: { ar: [{ fr: 'président' }, { ar: ': طفلة' }] }, from: 'F' },
          { title: { ar: [{ fr: 'secrétaire' }, { ar: ': ولد' }] }, from: 'G' },
          { title: { ar: [{ fr: 'trésorier' }, { ar: ': واحد من البقية' }] }, from: 'all' },
        ],
      },
    },
    replay: { snapshot: { picks: [0, 6, 1], mode: 'and', explored: 'done', open: null } },
  },
  {
    title: 'ChoiceProduct (dn2q3a: 10 members vote for one of 3 books, the strip, 3^10)',
    spec: {
      component: 'ChoiceProduct',
      props: {
        pool: { groups: [{ label: 'L', count: 3 }], repeat: true },
        stages: Array.from({ length: 10 }, (_, i) => ({ tag: `m${i + 1}`, from: 'all' })),
        insight: { ar: [{ ar: 'نفس الخيارات في كل مرحلة: نعاودو.' }] },
      },
    },
    replay: {
      snapshot: {
        picks: [0, 2, 1, ...Array.from({ length: 7 }, () => null)],
        mode: 'and',
        explored: 'done',
        open: 3,
      },
    },
  },
  {
    title: 'ChoiceProduct (dn2q4a: 10 members on 10 chairs, 10 shrinking stages, 10!)',
    spec: {
      component: 'ChoiceProduct',
      props: {
        pool: CLUB,
        stages: Array.from({ length: 10 }, () => ({ from: 'all' })),
        allowSwitch: false,
      },
    },
    replay: {
      snapshot: {
        picks: [0, 6, 1, ...Array.from({ length: 7 }, () => null)],
        mode: 'and',
        explored: 'done',
        open: 3,
      },
    },
  },
  {
    title: 'ChoiceProduct (dn2q4b: the 6 girls side by side, a block sliding over 10 chairs: 5 x 6! x 4!)',
    spec: {
      component: 'ChoiceProduct',
      props: { pool: CLUB, stages: [{ block: 'F' }] },
    },
    replay: {
      snapshot: { picks: [null], mode: 'and', explored: 'done', start: 4, visited: [0, 1, 2, 3, 4] },
    },
  },
];
