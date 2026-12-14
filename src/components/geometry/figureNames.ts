/**
 * A tap on a point or a segment of the figure writes its name on the line
 * he is typing (pack G1, mockup A; PACK_G_PLAN (d)). The canvas and the
 * worksheet live far apart in the tree (the figure on the step card or in
 * the strip, the worksheet under it), so the name goes through this small
 * channel: the open worksheet listens while it can be typed in, the canvas
 * sends. Nothing is sent while a finger moves (a tap, on release).
 */
type Listener = (name: string) => void;

const listeners = new Set<Listener>();

/** Sends a name to the line being typed; false when no worksheet is listening. */
export function sendFigureName(name: string): boolean {
  if (listeners.size === 0) {
    return false;
  }
  // The newest listener is the worksheet he is on.
  const last = [...listeners].pop()!;
  last(name);
  return true;
}

/** Listens for names; returns the way to stop. */
export function listenFigureNames(l: Listener): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
