import React from 'react';
import { render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost } from '../../components/ComponentHost';
import type { ComponentEvent } from '../../components/contract';
import { resolveSpec } from '../../components/registry';
import { PROBABILITES_EX2_CASES } from './probabilitesEx2Demo';

describe('3s-se-probabilites-ex2 demo cases: the three-level tree, white balls, the board gate', () => {
  it('every case validates against the registry', () => {
    for (const c of PROBABILITES_EX2_CASES) {
      const r = resolveSpec(c.spec!);
      expect([c.title, r.ok ? 'ok' : r.detail]).toEqual([c.title, 'ok']);
    }
  });

  it.each(PROBABILITES_EX2_CASES.map(c => [c.title, c] as const))(
    '%s: live and replay render without a fallback, and emit nothing by themselves',
    async (_t, c) => {
      const errors: unknown[] = [];
      const events: ComponentEvent[] = [];
      await render(
        <>
          <ComponentHost
            spec={c.spec!}
            defaultInstanceId="live"
            mode="interactive"
            onEvent={e => events.push(e)}
            onError={(...a) => errors.push(a)}
          />
          <ComponentHost
            spec={c.spec!}
            defaultInstanceId="replay"
            mode="replay"
            onEvent={e => events.push(e)}
            onError={(...a) => errors.push(a)}
            {...(c.replay?.snapshot && { snapshot: c.replay.snapshot })}
          />
        </>,
      );
      expect(errors).toEqual([]);
      expect(events).toEqual([]);
      expect(screen.toJSON()).not.toBeNull();
    },
  );
});
