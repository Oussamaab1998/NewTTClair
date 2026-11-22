import { contrast } from './contrast';
import { nightPalette as n } from './nightPalette';

const WHITE = '#ffffff';

// Night set (« Cahier vivant » stage 8b): the same WCAG 2.x bars as the
// light set (contrast.test.ts): 4.5:1 for text, 3:1 for control edges.
describe('night colours: contrast', () => {
  it.each([
    ['text on the page', n.text, n.page],
    ['text on a surface', n.text, n.surface],
    ['text on a raised control', n.text, n.raised],
    ['text on a sunk track', n.text, n.sunken],
    ['muted text on the page', n.textMuted, n.page],
    ['muted text on a surface', n.textMuted, n.surface],
    ['a disabled label on a surface', n.textDisabled, n.surface],
    ['the pen (his lines, links) on a surface', n.pen, n.surface],
    ['the pen on the page', n.pen, n.page],
    ['white on the ink fill', WHITE, n.inkFill],
    ['white on the disabled fill', WHITE, n.inkFillDisabled],
    ['white on the pen fill', WHITE, n.penFill],
    ['white on the green fill', WHITE, n.greenFill],
    ['white on the teal fill', WHITE, n.tealFill],
    ['text on the highlighter', n.text, n.marker],
    ['text on the soft highlighter', n.text, n.markerSoft],
    ['muted words on the ink fill', n.onInkMuted, n.inkFill],
    ['green words on their note', n.greenText, n.greenBg],
    ['the green mark on a surface', n.green, n.surface],
    ['red words on their note', n.redText, n.redBg],
    ['the red mark on a surface', n.red, n.surface],
    ['amber words on their note', n.amberText, n.amberBg],
  ])('%s ≥ 4.5:1', (_what, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['a control edge on a surface', n.control, n.surface],
    ['a control edge on the page', n.control, n.page],
    ['a strong edge on a surface', n.inkEdge, n.surface],
    ['the pen edge on a surface', n.penEdge, n.surface],
  ])('%s ≥ 3:1 (non-text)', (_what, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});
