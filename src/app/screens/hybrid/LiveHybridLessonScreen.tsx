/**
 * The lesson board as the app opens it: the live AI side (src/hybrid/live.ts)
 * made once per question, with the app's key and store (debug builds:
 * `-devMover slow` puts the slow, free stand-in in its place, and
 * `-devHybridActs` plays acts on the board once it is open).
 */
import React, { useState } from 'react';

import {
  AI_MONTHLY_USD,
  GUEST_MONTHLY_USD,
  storeBudget,
} from '../../../ai/budget/monthly';
import { useAccount } from '../../../account/AccountProvider';
import { helpMenu, helpSchemaOf, liveHelp } from '../../../ai/help';
import { exercisePack } from '../../../ai/tutor';
import { localLlmConfig } from '../../../config/llm';
import { liveAi } from '../../../hybrid/live';
import { liveTeacher } from './teacher';
import { appStore } from '../../../storage/appStore';
import { nativeSpeech } from '../../../voice/speech';
import { SpeechProvider } from '../../../voice/SpeechContext';
import type * as DevOnly from '../../dev';
import type * as DevLaunch from '../../dev/launch';
import {
  HybridLessonScreen,
  type HybridLessonScreenProps,
} from './HybridLessonScreen';

/** Debug builds only; `__DEV__` is false in release, so Metro drops the require. */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../../dev') as typeof DevOnly)
  : null;

/** The launch arguments of the board's own (same rule: dropped in release). */
const devLaunch: typeof DevLaunch | null = __DEV__
  ? (require('../../dev/launch') as typeof DevLaunch)
  : null;

export function LiveHybridLessonScreen(
  p: Omit<HybridLessonScreenProps, 'mover' | 'templates'>,
) {
  // One AI budget a month for all his AI: the board's moves, the teacher and
  // «Demande au prof» (D110); a guest under the account lock has less.
  const account = useAccount();
  const [helpBudget] = useState(() =>
    storeBudget(p.store ?? appStore(), {
      monthlyUsd:
        account.gate && !account.full ? GUEST_MONTHLY_USD : AI_MONTHLY_USD,
    }),
  );
  const [ai] = useState(() =>
    liveAi({
      store: p.store ?? appStore(),
      apiKey: localLlmConfig().anthropicApiKey,
      exerciseId: p.loaded.exercise.id,
      questionId: p.questionId,
      notes:
        exercisePack(p.loaded, p.raw as never).questions.get(p.questionId)
          ?.notes ?? null,
      devMover: devOnly?.devMoverAtLaunch() ?? null,
      budget: helpBudget,
    }),
  );
  // The teacher's own calls and allowance (`-devTeacher canned`: a free stand-in).
  const [teacher] = useState(() =>
    liveTeacher({
      store: p.store ?? appStore(),
      apiKey: localLlmConfig().anthropicApiKey,
      devTeacher: devOnly?.devTeacherAtLaunch() ?? null,
      budget: helpBudget,
    }),
  );
  // «Demande au prof» (D110): the help call (`-devHelp canned|slow`: a free
  // stand-in; `off`: no buttons).
  const [help] = useState(() => {
    const dev = devLaunch?.devHelpAtLaunch() ?? null;
    return dev === 'off'
      ? null
      : liveHelp({
          budget: helpBudget,
          apiKey: localLlmConfig().anthropicApiKey,
          devHelp: dev,
          schemaOf: helpSchemaOf,
        });
  });
  const [devActs] = useState(() => devLaunch?.devHybridActsAtLaunch() ?? []);
  // «Dis ta ligne»: the phone's recognizer, on the device (docs/VOICE_PLAN.md).
  const [speech] = useState(() =>
    nativeSpeech({
      audioFile: devLaunch?.devVoiceFileAtLaunch() ?? null,
      allowServer: devLaunch?.devVoiceServerAtLaunch() ?? false,
      noHints: devLaunch?.devVoiceNoHintsAtLaunch() ?? false,
    }),
  );
  return (
    <SpeechProvider engine={speech}>
      <HybridLessonScreen
        {...p}
        mover={ai.mover}
        templates={ai.templates}
        teacher={teacher}
        {...(help && { help, helpBudget, helpMenu })}
        {...(devActs.length > 0 && { devActs })}
      />
    </SpeechProvider>
  );
}
