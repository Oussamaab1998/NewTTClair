/**
 * The recognizer a screen gives its Worksheets (docs/VOICE_PLAN.md). Without a
 * provider, or where the phone has none, there is no mic.
 */
import React, { createContext, useContext, type ReactNode } from 'react';

import type { SpeechEngine } from './speech';

const SpeechContext = createContext<SpeechEngine | null>(null);

export function SpeechProvider({
  engine,
  children,
}: {
  engine: SpeechEngine | null;
  children: ReactNode;
}) {
  return (
    <SpeechContext.Provider value={engine}>{children}</SpeechContext.Provider>
  );
}

export const useSpeech = (): SpeechEngine | null => useContext(SpeechContext);
