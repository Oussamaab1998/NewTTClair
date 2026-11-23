/**
 * The launch splash in the app (D108): shown once per cold start, over the
 * first screen, until it has faded out. Coming back from the background does
 * not show it again (the app stays mounted). A tap that skips it is logged.
 * `-devSplash off` (debug builds) leaves it out, for screenshot passes.
 */
import React, { useCallback, useState } from 'react';

import type * as DevOnly from '../dev';
import { appEventStore } from '../appEventStore';
import { EventLog } from '../../telemetry/log';
import { LaunchSplash } from './LaunchSplash';

const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../dev') as typeof DevOnly)
  : null;

function logSkip(): void {
  try {
    new EventLog(
      {
        sessionId: `splash-${Date.now().toString(36)}`,
        studentId: 'local-anon',
        exerciseId: 'app',
        contentVersion: 'app',
      },
      undefined,
      appEventStore(),
    ).append([
      {
        t: 'component_event',
        questionId: 'app',
        stepId: 'launch',
        component: 'LaunchSplash',
        name: 'skip',
        payload: {},
      },
    ]);
  } catch {
    // A log problem must never keep the app behind its splash.
  }
}

export function AppSplash() {
  const [on, setOn] = useState(() => !devOnly?.devSplashOffAtLaunch());
  const done = useCallback(() => setOn(false), []);
  return on ? <LaunchSplash onDone={done} onSkip={logSkip} /> : null;
}
