/**
 * Horizontal scroll of a typed line wider than its field: keep the cursor in
 * view with a margin on the side it moves to (typing at the end, ← back to the
 * start). Null: the cursor is already in view, no scroll.
 */
export function scrollForCursor(
  cursorX: number,
  scrollX: number,
  viewWidth: number,
  margin: number,
): number | null {
  if (viewWidth <= 0) {
    return null;
  }
  if (cursorX - margin < scrollX) {
    return Math.max(0, cursorX - margin);
  }
  if (cursorX + margin > scrollX + viewWidth) {
    return cursorX + margin - viewWidth;
  }
  return null;
}

/** A drag on the line: one cursor place per this many points (WRITING_KEYPAD_PLAN.md). */
export const DRAG_STEP_PT = 14;

/**
 * Cursor places to move now for a drag at `dx` points from where it started,
 * when `done` places were already moved (signed: + is →, − is ←). Whole steps
 * only, so a finger that stops does not make the cursor creep.
 */
export function dragSteps(dx: number, done: number, step = DRAG_STEP_PT): number {
  const total = Math.sign(dx) * Math.floor(Math.abs(dx) / step);
  return total - done;
}
