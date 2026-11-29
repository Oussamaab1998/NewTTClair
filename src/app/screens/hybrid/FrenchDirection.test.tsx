/**
 * «Français simple» (D114): no French text of the lesson is laid out right
 * to left. A style that forces `writingDirection: 'rtl'` on a text that
 * turns French moves its full stop to the start of the line (« .sur un mot »,
 * the question's start card, 2026-11-28). App texts force no direction
 * (src/i18n/direction.test.ts); only derja content (the exercise's
 * sentences, his own words) keeps it. Nor is a French app text aligned right
 * like its derja (the start card's note and the warm-up's intro, 3ème
 * simulator check, 2026-11-29): its side follows the language
 * (`theme.textSide`). A French line deliberately at the right says so with
 * `writingDirection: 'ltr'`.
 */
import '../../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { setExplainLanguage } from '../../../i18n/explain';
import type { Rich } from '../../../content/schema';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import { CATALOG } from '../../exercises';
import { HybridLessonScreen } from './HybridLessonScreen';
import { WarmupScreen } from './warmup/WarmupScreen';

type Node = ReturnType<typeof screen.toJSON>;

const ARABIC = /[\u0600-\u06FF]/;
const FRENCH_WORD = /[A-Za-z\u00C0-\u00FF]{3,}/;

/**
 * The texts laid out right to left whose own words are French: forced right
 * to left, or reading from their first letter but aligned right.
 */
function rtlFrench(tree: Node): string[] {
  const out: string[] = [];
  const walk = (n: Node | string, rtl: boolean): void => {
    if (n === null || typeof n === 'string') {
      return;
    }
    if (Array.isArray(n)) {
      n.forEach(x => walk(x, rtl));
      return;
    }
    let here = false;
    if (n.type === 'Text') {
      const style = StyleSheet.flatten(n.props.style);
      const dir = style?.writingDirection;
      here = dir === 'rtl' || (rtl && dir === undefined);
      const right = dir === undefined && style?.textAlign === 'right';
      const own = (n.children ?? [])
        .filter((c): c is string => typeof c === 'string')
        .join('');
      if ((here || right) && FRENCH_WORD.test(own) && !ARABIC.test(own)) {
        out.push(own);
      }
    }
    (n.children ?? []).forEach(c => walk(c as Node | string, here));
  };
  walk(tree, false);
  return out;
}

function exerciseOf(id: string) {
  const e = CATALOG.find(x => x.id === id)!;
  if (!e.result.ok) {
    throw new Error(e.result.errors.join('\n'));
  }
  return { loaded: e.result.loaded, raw: e.raw };
}

async function openQuestion(id: string, questionId: string) {
  const { loaded, raw } = exerciseOf(id);
  await render(
    <HybridLessonScreen
      loaded={loaded}
      raw={raw}
      questionId={questionId}
      onBack={() => {}}
      store={memoryStore()}
      doneRecord={createDoneRecord(memoryStore())}
    />,
  );
}

beforeEach(() => setExplainLanguage('fr'));
afterEach(() => setExplainLanguage('ar'));

describe('in French, no French text reads right to left', () => {
  it('the question’s start card (its note ends with its full stop)', async () => {
    await openQuestion('4s-m-exp-ex1', 'exp1B2c');
    expect(screen.getByTestId('paper-first')).toBeOnTheScreen();
    expect(rtlFrench(screen.toJSON())).toEqual([]);
  });

  it('the step card, step by step', async () => {
    await openQuestion('4s-m-exp-ex1', 'exp1B2c');
    await fireEvent.press(screen.getByTestId('paper-steps'));
    expect(screen.queryByTestId('paper-first')).toBeNull();
    expect(rtlFrench(screen.toJSON())).toEqual([]);
  });

  it('« Ma copie », the solo sheet', async () => {
    await openQuestion('4s-m-exp-ex1', 'exp1B2c');
    await fireEvent.press(screen.getByTestId('paper-solo'));
    expect(rtlFrench(screen.toJSON())).toEqual([]);
  });

  it('the warm-up’s intro: its words and bullets start at the left', async () => {
    const { loaded } = exerciseOf('bac2022c-ex2');
    await render(
      <WarmupScreen
        title={loaded.exercise.title as Rich}
        warmup={loaded.exercise.warmup!}
        onDone={() => {}}
        onBack={() => {}}
      />,
    );
    expect(screen.getByTestId('warmup-intro')).toBeOnTheScreen();
    expect(rtlFrench(screen.toJSON())).toEqual([]);
    const points = screen.getAllByTestId('warmup-point');
    expect(points).toHaveLength(4);
    for (const point of points) {
      expect(StyleSheet.flatten(point.props.style).flexDirection).toBe('row');
    }
  });

  it('the warm-up’s intro in derja keeps its right-to-left side', async () => {
    setExplainLanguage('ar');
    const { loaded } = exerciseOf('bac2022c-ex2');
    await render(
      <WarmupScreen
        title={loaded.exercise.title as Rich}
        warmup={loaded.exercise.warmup!}
        onDone={() => {}}
        onBack={() => {}}
      />,
    );
    const [point] = screen.getAllByTestId('warmup-point');
    expect(StyleSheet.flatten(point!.props.style).flexDirection).toBe(
      'row-reverse',
    );
  });

  it('finds a French text forced right to left (a guard for the tests above)', () => {
    const tree = {
      type: 'View',
      props: {},
      children: [
        {
          type: 'Text',
          props: { style: { writingDirection: 'rtl' } },
          children: ['Un appui long sur un mot.'],
        },
        {
          type: 'Text',
          props: { style: { writingDirection: 'rtl' } },
          children: ['ضغطة طويلة على كلمة.'],
        },
        { type: 'Text', props: {}, children: ['Vous êtes ici'] },
        {
          type: 'Text',
          props: { style: { textAlign: 'right' } },
          children: ['Tu peux changer de façon.'],
        },
        {
          type: 'Text',
          props: { style: { textAlign: 'right', writingDirection: 'ltr' } },
          children: ['La copie d’examen'],
        },
      ],
    } as unknown as Node;
    expect(rtlFrench(tree)).toEqual([
      'Un appui long sur un mot.',
      'Tu peux changer de façon.',
    ]);
  });
});
