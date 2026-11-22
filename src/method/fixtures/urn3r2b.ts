/**
 * The urn of docs/exercises/3S-SE-PROBABILITES-EX2.md as the engine sees it,
 * for the tests of the draw-tree templates (not lesson content): 3 red balls
 * (value 1: r1, r2, r3) and 2 white ones (value 0: b1, b2), two balls drawn
 * in three ways, and the three games of question 5.
 */
import type { Experiment } from '../../engine/calls';

export const URN_3R_2B = [
  { id: 'r1', value: 1 },
  { id: 'r2', value: 1 },
  { id: 'r3', value: 1 },
  { id: 'b1', value: 0 },
  { id: 'b2', value: 0 },
];

/** The 10 simultaneous draws of question 3, value 1 for a winning one (same colour). */
const DRAWS_OF_TWO = [
  ['r1r2', 1],
  ['r1r3', 1],
  ['r2r3', 1],
  ['r1b1', 0],
  ['r1b2', 0],
  ['r2b1', 0],
  ['r2b2', 0],
  ['r3b1', 0],
  ['r3b2', 0],
  ['b1b2', 1],
] as const;

export const URN_EXPERIMENTS: Record<
  'avec_remise' | 'sans_remise' | 'simultane' | 'trois_parties',
  Experiment
> = {
  avec_remise: { urn: URN_3R_2B, draw: 'ordered_with_replacement', k: 2 },
  sans_remise: { urn: URN_3R_2B, draw: 'ordered', k: 2 },
  simultane: { urn: URN_3R_2B, draw: 'simultaneous', k: 2 },
  trois_parties: {
    urn: DRAWS_OF_TWO.map(([id, value]) => ({ id, value })),
    draw: 'ordered_with_replacement',
    k: 3,
  },
};
