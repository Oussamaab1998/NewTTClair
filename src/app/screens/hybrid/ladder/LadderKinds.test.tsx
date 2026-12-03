/**
 * Help in three kinds (D125, docs/HELP_KINDS_PLAN.md): on a step with its
 * `kinds`, levels 1 and 2 show the tabs «Dessin», «Exemple», «Règle»; the
 * first kind of the order opens, one tap switches, and his profile's order
 * says why it came first. Every level logs the kind it opened with and every
 * switch (`help_kind`). A step without kinds keeps today's levels.
 */
import '../../../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { ladderFor } from '../../../../content/help/help';
import type { Kinds, Ladder } from '../../../../content/help/schema';
import {
  questionCtx,
  startQuestion,
} from '../../../../hybrid/conductor/conductor';
import '../../../../method/library';
import { applyKindOutcome, setFirstKind } from '../../../../ai/profile/kinds';
import {
  emptyProfile,
  loadProfile,
  saveProfile,
  type StudentProfile,
} from '../../../../ai/profile/profile';
import type { ConductorState } from '../../../../hybrid/conductor/types';
import { memoryStore, type KeyValueStore } from '../../../../storage/kv';
import type { Event } from '../../../../telemetry/events';
import { CATALOG } from '../../../exercises';
import { AiHelpContext, useAiHelp } from '../aihelp/useAiHelp';
import { LadderView, type KindOrder } from './LadderView';

const LN = '4s-m-ln-ex1';
const QUESTION = 'ln1A1a1';
const FRAME = 'mln1A1a1.c_rewrite';
const entry = CATALOG.find(e => e.id === LN)!;
const loaded = entry.result.ok ? entry.result.loaded : null;
// The pilot step has its own kinds now: drop them for «a step without kinds».
const pilot = ladderFor(LN, QUESTION, FRAME)!;
const base: Ladder = { ...pilot };
delete base.kinds;
const say = base.idea.text[0]!;
const curve = {
  component: 'FunctionPlot' as const,
  props: { fn: 'expr:ln(x)', domain: [0.05, 4], range: [-3, 1.5] },
};
const KINDS: Kinds = {
  idea: {
    picture: { say: [say], figure: curve },
    example: { lines: [{ math: '\\ln 0{,}001 \\approx -6{,}91' }] },
  },
  example: {
    picture: { say: [say], figure: curve },
    rule: { lines: [{ math: 'a + (-\\infty) = -\\infty' }] },
  },
};
const withKinds: Ladder = { ...base, kinds: KINDS };

const ctx = questionCtx(loaded!, entry.raw as never, QUESTION);
const start = startQuestion(ctx);

function Board({
  ladder,
  level,
  events,
  kindOrder,
  store: given,
  state = start,
}: {
  ladder: Ladder;
  level: number;
  events: Event[];
  kindOrder?: KindOrder;
  store?: KeyValueStore;
  state?: ConductorState;
}) {
  const [store] = React.useState(() => given ?? memoryStore());
  const help = useAiHelp({
    ai: null,
    budget: null,
    store,
    ctx,
    state,
    eventSink: { append: e => events.push(...e) },
  });
  return (
    <AiHelpContext.Provider value={help}>
      <LadderView
        ladder={ladder}
        level={level}
        lines
        disabled={false}
        busy={false}
        onLine={() => undefined}
        frameId={FRAME}
        {...(kindOrder && { kindOrder })}
      />
    </AiHelpContext.Provider>
  );
}

const kindEvents = (events: Event[]) =>
  events.flatMap(e =>
    e.t === 'help_kind'
      ? [
          {
            action: e.action,
            level: e.level,
            kind: e.kind,
            from: e.from,
            why: e.why,
          },
        ]
      : [],
  );

test('a step without kinds keeps today’s levels: no tabs, no event', async () => {
  const events: Event[] = [];
  await render(<Board ladder={base} level={2} events={events} />);
  expect(screen.getByTestId('ladder-level-2')).toBeTruthy();
  expect(screen.queryByTestId('ladder-kind-2-picture')).toBeNull();
  expect(kindEvents(events)).toEqual([]);
});

test('level 1 opens on «Dessin», and one tap switches the kind', async () => {
  const events: Event[] = [];
  await render(<Board ladder={withKinds} level={1} events={events} />);
  expect(screen.getByText('Dessin')).toBeTruthy();
  expect(screen.getByText('Exemple')).toBeTruthy();
  expect(screen.getByText('Règle')).toBeTruthy();
  expect(
    screen.getByTestId('ladder-kind-1-picture').props.accessibilityState,
  ).toEqual({ selected: true });
  expect(screen.getByTestId('ladder-kind-1-body-picture')).toBeTruthy();
  expect(screen.getByTestId('ladder-kind-1-figure')).toBeTruthy();
  // The default order says nothing about why.
  expect(screen.queryByTestId('ladder-kind-why')).toBeNull();

  await fireEvent.press(screen.getByTestId('ladder-kind-1-example'));
  expect(screen.getByTestId('ladder-kind-1-body-example')).toBeTruthy();
  expect(screen.getByTestId('ladder-kind-1-line-0')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('ladder-kind-1-rule'));
  // Level 1's «Règle» is today's idea, with its legend.
  expect(screen.getByTestId('ladder-kind-1-body-rule')).toBeTruthy();
  expect(screen.getByTestId('ladder-idea-legend')).toBeTruthy();
  // The tab he is on again changes nothing.
  await fireEvent.press(screen.getByTestId('ladder-kind-1-rule'));

  expect(kindEvents(events)).toEqual([
    {
      action: 'shown',
      level: 1,
      kind: 'picture',
      from: undefined,
      why: 'default',
    },
    {
      action: 'switched',
      level: 1,
      kind: 'example',
      from: 'picture',
      why: undefined,
    },
    {
      action: 'switched',
      level: 1,
      kind: 'rule',
      from: 'example',
      why: undefined,
    },
  ]);
});

test('his order opens his kind first and says why; level 2’s «Exemple» is today’s example', async () => {
  const events: Event[] = [];
  const order: KindOrder = {
    order: ['rule', 'picture', 'example'],
    why: 'profile',
  };
  await render(
    <Board ladder={withKinds} level={2} events={events} kindOrder={order} />,
  );
  expect(screen.getByTestId('ladder-kind-2-body-rule')).toBeTruthy();
  expect(screen.getByTestId('ladder-kind-2-rule')).toBeTruthy();
  expect(
    screen.getByText("On commence par la règle : c'est ce qui t'aide le plus."),
  ).toBeTruthy();
  // Level 2 in three kinds is not only a solved example.
  expect(screen.getByText('Pour comprendre')).toBeTruthy();

  await fireEvent.press(screen.getByTestId('ladder-kind-2-example'));
  expect(screen.getByTestId('ladder-example-rule')).toBeTruthy();
  // The why line belongs to the kind that came first.
  expect(screen.queryByTestId('ladder-kind-why')).toBeNull();

  expect(kindEvents(events)).toEqual([
    {
      action: 'shown',
      level: 2,
      kind: 'rule',
      from: undefined,
      why: 'profile',
    },
    {
      action: 'switched',
      level: 2,
      kind: 'example',
      from: 'rule',
      why: undefined,
    },
  ]);
});

test('each level logs the kind it opened with once', async () => {
  const events: Event[] = [];
  const view = await render(
    <Board ladder={withKinds} level={1} events={events} />,
  );
  await view.rerender(<Board ladder={withKinds} level={2} events={events} />);
  await view.rerender(<Board ladder={withKinds} level={3} events={events} />);
  expect(kindEvents(events).map(e => [e.action, e.level])).toEqual([
    ['shown', 1],
    ['shown', 2],
  ]);
  // Level 3 is the same for everyone: no tabs.
  expect(screen.getByTestId('ladder-level-3')).toBeTruthy();
  expect(screen.queryByTestId('ladder-kind-3-picture')).toBeNull();
});

const atLevel = (n: number): ConductorState => ({
  ...start,
  progress: { ...start.progress, ladder: n },
});
const storeWith = (p: StudentProfile): KeyValueStore => {
  const store = memoryStore();
  saveProfile(store, p);
  return store;
};

test('his profile sets the order: the kind that leads opens first, and says why', async () => {
  let p = emptyProfile(0);
  p = applyKindOutcome(applyKindOutcome(p, 'rule', true), 'rule', true);
  const events: Event[] = [];
  await render(
    <Board ladder={withKinds} level={1} events={events} store={storeWith(p)} />,
  );
  expect(screen.getByTestId('ladder-kind-1-body-rule')).toBeTruthy();
  expect(
    screen.getByText("On commence par la règle : c'est ce qui t'aide le plus."),
  ).toBeTruthy();
  expect(kindEvents(events)[0]).toMatchObject({ kind: 'rule', why: 'profile' });
});

test('his own choice wins over the counts', async () => {
  let p = emptyProfile(0);
  p = applyKindOutcome(applyKindOutcome(p, 'rule', true), 'rule', true);
  p = setFirstKind(p, 'example');
  await render(
    <Board ladder={withKinds} level={1} events={[]} store={storeWith(p)} />,
  );
  expect(screen.getByTestId('ladder-kind-1-body-example')).toBeTruthy();
  expect(
    screen.getByText('Tu commences toujours par un exemple.'),
  ).toBeTruthy();
});

test('the step settled after his switch to «Exemple»: Exemple helped, in his profile and the log', async () => {
  expect(start.route[start.at]).toBe(FRAME);
  const store = memoryStore();
  const events: Event[] = [];
  const view = await render(
    <Board
      ladder={withKinds}
      level={1}
      events={events}
      store={store}
      state={atLevel(1)}
    />,
  );
  // He switches to «Exemple», then his line settles the step.
  await fireEvent.press(screen.getByTestId('ladder-kind-1-example'));
  await view.rerender(
    <Board
      ladder={withKinds}
      level={1}
      events={events}
      store={store}
      state={{ ...atLevel(1), at: start.at + 1 }}
    />,
  );
  const counts = loadProfile(store)?.explain?.counts;
  expect(counts?.example).toEqual({ shown: 1, helped: 1 });
  expect(counts?.picture).toEqual({ shown: 0, helped: 0 });
  expect(kindEvents(events).at(-1)).toMatchObject({
    action: 'helped',
    level: 1,
    kind: 'example',
  });
});

test('the next level opened: the kind he read on level 1 missed, level 2 goes on', async () => {
  const store = memoryStore();
  const events: Event[] = [];
  const view = await render(
    <Board
      ladder={withKinds}
      level={1}
      events={events}
      store={store}
      state={atLevel(1)}
    />,
  );
  await view.rerender(
    <Board
      ladder={withKinds}
      level={2}
      events={events}
      store={store}
      state={atLevel(2)}
    />,
  );
  const counts = loadProfile(store)?.explain?.counts;
  expect(counts?.picture).toEqual({ shown: 1, helped: 0 });
  expect(kindEvents(events).map(e => [e.action, e.level])).toEqual([
    ['shown', 1],
    ['shown', 2],
    ['missed', 1],
  ]);
  // Then his line settles the step: level 2's kind helped.
  await view.rerender(
    <Board
      ladder={withKinds}
      level={2}
      events={events}
      store={store}
      state={{ ...atLevel(2), at: start.at + 1 }}
    />,
  );
  expect(loadProfile(store)?.explain?.counts?.picture).toEqual({
    shown: 2,
    helped: 1,
  });
});
