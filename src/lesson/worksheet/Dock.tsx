/**
 * The dock (docs/WRITING_KEYPAD_PLAN.md, D97): the line being written, its
 * chips and its keys sit at the bottom of the screen while the page of his
 * lines scrolls above. A screen with a dock wraps its content in
 * `DockProvider` and puts `<DockSlot />` under its scroll; a Worksheet inside
 * sends its writing part there. Without a provider the Worksheet draws
 * inline, as before (the Formules drills, the warm-up).
 *
 * On a key only the slot redraws (useSyncExternalStore), not the scroll
 * above it. The dock folds to one bar, «J'écris ma ligne» (D121, mockup
 * option A), while he scrolls up to read his lines and when a help level
 * opens; a tap on the bar brings it back, his line as he left it.
 */
import React, {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '../../theme';

export interface DockState {
  /** The Worksheet whose writing part is shown (one at a time). */
  owner: string | null;
  el: ReactNode;
  /** Folded to one bar: the line, its chips and its keys are put away (kept). */
  folded: boolean;
}

/**
 * Why the dock folded or unfolded (the `dock` event, docs/DATA.md): `help` a
 * help level opened (automatic), `scroll` his finger took the board up,
 * `tap` his tap on the bar.
 */
export type DockVia = 'help' | 'scroll' | 'tap';

const EMPTY: DockState = { owner: null, el: null, folded: false };

export class DockStore {
  private state: DockState = EMPTY;
  private listeners = new Set<() => void>();

  /** `onFold`: told each time the dock folds or unfolds (not when a line comes or goes). */
  constructor(
    private readonly onFold?: (folded: boolean, via: DockVia) => void,
  ) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  get = (): DockState => this.state;

  private emit(next: DockState) {
    this.state = next;
    this.listeners.forEach(l => l());
  }

  put(owner: string, el: ReactNode) {
    if (this.state.owner !== owner) {
      // Another line: its keys start unfolded.
      this.emit({ owner, el, folded: false });
    } else if (this.state.el !== el) {
      this.emit({ ...this.state, el });
    }
  }

  clear(owner: string) {
    if (this.state.owner === owner) {
      this.emit(EMPTY);
    }
  }

  /** Folds or unfolds the line shown; false when nothing changed (no line, or already so). */
  fold(folded: boolean, via: DockVia): boolean {
    if (this.state.folded === folded || this.state.owner === null) {
      return false;
    }
    this.emit({ ...this.state, folded });
    try {
      this.onFold?.(folded, via);
    } catch {
      // The board never stops for its notes.
    }
    return true;
  }
}

const DockContext = createContext<DockStore | null>(null);

export function DockProvider({
  store,
  children,
}: {
  store: DockStore;
  children: ReactNode;
}) {
  return <DockContext.Provider value={store}>{children}</DockContext.Provider>;
}

/** The screen's dock, or null: the Worksheet then draws its writing part inline. */
export const useDock = (): DockStore | null => useContext(DockContext);

const NO_DOCK = {
  subscribe: () => () => {},
  get: () => EMPTY,
};

/**
 * Whether the keys are folded (always false without a dock). Only the flag is
 * read: a Worksheet does not redraw when its own writing part is put in.
 */
export function useDockFolded(dock: DockStore | null): boolean {
  const source = dock ?? NO_DOCK;
  return useSyncExternalStore(source.subscribe, () => source.get().folded);
}

const DockHiddenContext = createContext(false);

/**
 * A part of the screen that is mounted but hidden (the step's paper folded
 * while a small case is open): a Worksheet inside it takes its writing part
 * out of the dock, and keeps its draft.
 */
export function DockHidden({
  hidden,
  children,
}: {
  hidden: boolean;
  children: ReactNode;
}) {
  const outer = useContext(DockHiddenContext);
  return (
    <DockHiddenContext.Provider value={outer || hidden}>
      {children}
    </DockHiddenContext.Provider>
  );
}

export const useDockHidden = (): boolean => useContext(DockHiddenContext);

/** Where the writing part is drawn: under the screen's scroll. */
export function DockSlot({ testID = 'dock' }: { testID?: string }) {
  const dock = useDock();
  const source = dock ?? NO_DOCK;
  const state = useSyncExternalStore(source.subscribe, source.get);
  if (!state.el) {
    return null;
  }
  return (
    <View key={state.owner ?? 'none'} style={styles.dock} testID={testID}>
      {state.el}
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    // The bottom row stays clear of the home-indicator zone, where iOS holds
    // touches for its swipe gesture: on the simulator, quick taps on a row
    // 43 pt from the edge were lost (1 in 6), none at 66 pt (2026-11-21).
    paddingBottom: theme.space.sheetBottom,
    backgroundColor: theme.color.card,
    borderTopLeftRadius: theme.radius.sheetTop,
    borderTopRightRadius: theme.radius.sheetTop,
    // The Cahier draws edges, not shadows (DESIGN.md).
    borderTopWidth: theme.border.line,
    borderColor: theme.color.border,
  },
});
