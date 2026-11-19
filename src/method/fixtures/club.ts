/**
 * The reading club of docs/exercises/3S-SE-DENOMBREMENT-EX2.md as the
 * engine sees it, for the tests of the counting templates (not lesson
 * content): 10 members, girls value 1 (rim, f2 … f6), boys value 0 (omar,
 * g2 … g4), and one experiment per group of questions.
 */
import type { Experiment } from '../../engine/calls';

export const CLUB = [
  { id: 'rim', value: 1 },
  ...[2, 3, 4, 5, 6].map(i => ({ id: `f${i}`, value: 1 })),
  { id: 'omar', value: 0 },
  ...[2, 3, 4].map(i => ({ id: `g${i}`, value: 0 })),
];

export const CLUB_EXPERIMENTS: Record<
  'bureau' | 'comite' | 'vote' | 'photo',
  Experiment
> = {
  /** Question 1: président, secrétaire, trésorier, three different members. */
  bureau: { urn: CLUB, draw: 'ordered', k: 3 },
  /** Question 2: a comité of 4, no roles. */
  comite: { urn: CLUB, draw: 'simultaneous', k: 4 },
  /** Question 3: each of the 10 members votes for one of three books. */
  vote: {
    urn: [
      { id: 'L1', value: 1 },
      { id: 'L2', value: 2 },
      { id: 'L3', value: 3 },
    ],
    draw: 'ordered_with_replacement',
    k: 10,
  },
  /** Question 4: the 10 members on 10 chairs. */
  photo: { urn: CLUB, draw: 'ordered', k: 10 },
};
