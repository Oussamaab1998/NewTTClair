import { HELP_MODEL } from './route';

describe('which model answers a press', () => {
  it('is Sonnet, past 75% of the month too (owner, 2026-11-23)', () => {
    expect(HELP_MODEL).toBe('sonnet');
  });
});
