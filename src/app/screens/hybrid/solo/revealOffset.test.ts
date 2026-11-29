/**
 * Where the solo sheet scrolls to show what just appeared (UX test
 * 2026-11-24, B6): the word on his line and the next part were drawn below
 * the view, under the dock, and nothing he could see changed.
 */
import { revealOffset } from './SoloSheet';

const view = (offset: number, height = 400) => ({ height, offset });

describe('revealOffset', () => {
  it('leaves the sheet where it is when the block is in view', () => {
    expect(revealOffset(100, 200, view(0), 8)).toBeNull();
  });

  it('brings a block below the view up to the bottom of the view', () => {
    // The word under the copy, at 900–1000, the view showing 0–400.
    expect(revealOffset(900, 1000, view(0), 8)).toBe(608);
  });

  it('brings a block above the view down to the top of the view', () => {
    expect(revealOffset(100, 150, view(500), 8)).toBe(92);
  });

  it('shows the top of a block taller than the view', () => {
    expect(revealOffset(900, 1600, view(0), 8)).toBe(892);
  });

  it('never scrolls above the start, and does nothing before the view is measured', () => {
    expect(revealOffset(0, 50, view(300), 8)).toBe(0);
    expect(revealOffset(900, 1000, { height: 0, offset: 0 }, 8)).toBeNull();
  });
});
