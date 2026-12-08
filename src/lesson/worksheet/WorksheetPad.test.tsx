/**
 * The layered pad of a line with x (D97, docs/WRITING_KEYPAD_PLAN.md):
 * « f(x) », « 123 », « Fonctions »; the long press on e; the piece chips.
 * Probability lines keep their calculator (Worksheet.test.tsx).
 */
import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';

import '../../i18n';
import i18n from '../../i18n';
import { DockProvider, DockSlot, DockStore } from './Dock';
import { eVariants, pieceTiles } from './pieces';
import type { SheetStep } from './model';
import { Worksheet, type SubmitInfo } from './Worksheet';

const STEP: SheetStep = { id: 'rewrite', label: { fr: 'f(−x)' } };
const F = 'e^x/(1+e^(2x))';

async function renderPad(onSubmit: (raw: string, info: SubmitInfo) => void) {
  await render(
    <Worksheet
      step={STEP}
      prompt={null}
      lines={[]}
      tiles={pieceTiles([F], [])}
      variants={eVariants([F], [])}
      scaffold={null}
      letters="x"
      onSubmit={onSubmit}
    />,
  );
}

const key = (k: string) => fireEvent.press(screen.getByTestId(`worksheet-key-${k}`));
const submit = () => fireEvent.press(screen.getByTestId('worksheet-submit'));

beforeAll(() => i18n.changeLanguage('fr'));

describe('Worksheet: the pad of a line with x', () => {
  it('opens on « f(x) »; « 123 » has the digits and arrows; « Fonctions » has ln, √, |x|', async () => {
    await renderPad(jest.fn());
    expect(screen.getByTestId('worksheet-layers')).toBeTruthy();
    expect(screen.getByTestId('worksheet-key-frac')).toBeTruthy();
    expect(screen.queryByTestId('worksheet-key-7')).toBeNull();
    expect(screen.queryByTestId('worksheet-key-left')).toBeNull();
    await fireEvent.press(screen.getByTestId('worksheet-layer-digits'));
    expect(screen.getByTestId('worksheet-key-7')).toBeTruthy();
    expect(screen.getByTestId('worksheet-key-left')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-layer-fn'));
    for (const k of ['ln', 'sqrt', 'abs', 'sin', 'cos', 'tan']) {
      expect(screen.getByTestId(`worksheet-key-${k}`)).toBeTruthy();
    }
    // ⌫ is beside the layer chips: on every layer.
    expect(screen.getByTestId('worksheet-key-back')).toBeTruthy();
  });
  it('→ beside ⌫ on « f(x) » steps out of an exponent: x³ − 2, not x^(3−2)', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await key('x');
    await key('pow');
    await fireEvent.press(screen.getByTestId('worksheet-layer-digits'));
    await key('3');
    // On « 123 » the arrows are in its own row: one → key only.
    expect(screen.getAllByTestId('worksheet-key-right')).toHaveLength(1);
    await fireEvent.press(screen.getByTestId('worksheet-layer-fx'));
    await key('right');
    await key('-');
    await key('2');
    await submit();
    expect(onSubmit.mock.calls[0]![0]).toBe('x^(3)-2');
  });
  it('a line across layers: 2 ln(x) + 1 is sent as the parser reads it', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await key('2');
    await fireEvent.press(screen.getByTestId('worksheet-layer-fn'));
    await key('ln');
    await fireEvent.press(screen.getByTestId('worksheet-layer-fx'));
    await key('x');
    await key('close');
    await key('+');
    await key('1');
    await submit();
    expect(onSubmit).toHaveBeenCalledWith('2ln(x)+1', expect.anything());
  });
  it('a long press on e shows its variants; one tap puts e²ˣ in, logged as a variant', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    expect(screen.queryByTestId('worksheet-variants')).toBeNull();
    await fireEvent(screen.getByTestId('worksheet-key-e'), 'longPress');
    expect(screen.getByTestId('worksheet-variants')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-variant-e^(2x)'));
    expect(screen.queryByTestId('worksheet-variants')).toBeNull();
    await key('+');
    await key('1');
    await submit();
    const [raw, info] = onSubmit.mock.calls[0]!;
    expect(raw).toBe('e^(2x)+1');
    expect(info.keys).toEqual(['variant:e^(2x)', '+', '1']);
  });
  it('e^□ opens an empty exponent with the cursor in it', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await fireEvent(screen.getByTestId('worksheet-key-e'), 'longPress');
    await fireEvent.press(screen.getByTestId('worksheet-variant-e^()'));
    await key('-');
    await key('x');
    await submit();
    expect(onSubmit.mock.calls[0]![0]).toBe('e^(-x)');
  });
  it('a tap on the empty field leaves an exponent: e², then + 1 on the main line', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await key('e');
    await key('pow');
    await key('2');
    await fireEvent.press(screen.getByTestId('worksheet-draft-field'));
    await key('+');
    await key('1');
    await submit();
    expect(onSubmit.mock.calls[0]![0]).toBe('e^(2)+1');
  });
  it('a tap on the empty field leaves a denominator: 1/2, then + 1 on the main line', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await key('1');
    await key('frac');
    await key('2');
    await fireEvent.press(screen.getByTestId('worksheet-draft-field'));
    await key('+');
    await key('1');
    await submit();
    expect(onSubmit.mock.calls[0]![0]).toBe('1/2+1');
  });
  it('« Mettre dans l\'exposant »: e, power, 1, fraction then the chip gives e^{1/x}', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await key('e');
    await key('pow');
    await key('1');
    await key('frac');
    await fireEvent.press(screen.getByTestId('worksheet-into-exponent'));
    expect(screen.queryByTestId('worksheet-into-exponent')).toBeNull();
    await key('x');
    await submit();
    const [raw, info] = onSubmit.mock.calls[0]!;
    expect(raw).toBe('e^(1/x)');
    expect(info.keys).toEqual(['e', 'pow', '1', 'frac', 'into_exponent', 'x']);
  });
  it('the long press on e gives e^{□/□}: the fraction in the exponent', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    await fireEvent(screen.getByTestId('worksheet-key-e'), 'longPress');
    await fireEvent.press(screen.getByTestId('worksheet-variant-e^(/)'));
    await key('1');
    await submit();
    // The empty denominator is named, not sent.
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId('worksheet-issue')).toBeTruthy();
  });
  it('a piece chip puts its piece in, logged as a piece', async () => {
    const onSubmit = jest.fn();
    await renderPad(onSubmit);
    // The statement's sum in parentheses is the first chip.
    await fireEvent.press(screen.getByTestId('worksheet-tile-0'));
    await submit();
    const [raw, info] = onSubmit.mock.calls[0]!;
    expect(raw).toBe('(1+e^(2x))');
    expect(info.keys).toEqual(['piece:(1+e^(2x))']);
  });
});

describe('Worksheet in a screen with a dock (D97)', () => {
  const inDock = async (letters?: 'x') => {
    const store = new DockStore();
    await render(
      <DockProvider store={store}>
        <Worksheet
          step={STEP}
          prompt={null}
          lines={[]}
          tiles={[]}
          scaffold={null}
          {...(letters && { letters })}
          onSubmit={jest.fn()}
        />
        <DockSlot />
      </DockProvider>,
    );
    return store;
  };
  it('a line with x sends its line and keys to the dock', async () => {
    await inDock('x');
    expect(
      within(screen.getByTestId('dock')).getByTestId('worksheet-key-x'),
    ).toBeTruthy();
  });
  it('a probability line keeps its calculator under the page', async () => {
    await inDock();
    expect(screen.queryByTestId('dock')).toBeNull();
    expect(screen.getByTestId('worksheet-key-7')).toBeTruthy();
  });
  it('folded, the dock is one bar « J’écris ma ligne »; a tap brings back his line as he left it (D121)', async () => {
    const store = await inDock('x');
    await fireEvent.press(screen.getByTestId('worksheet-key-x'));
    await act(() => {
      store.fold(true, 'scroll');
    });
    expect(screen.queryByTestId('worksheet-key-x')).toBeNull();
    expect(screen.queryByTestId('worksheet-draft')).toBeNull();
    expect(screen.queryByTestId('worksheet-submit')).toBeNull();
    expect(screen.getByTestId('worksheet-unfold')).toHaveTextContent(
      "J'écris ma ligne",
    );
    await fireEvent.press(screen.getByTestId('worksheet-unfold'));
    expect(screen.getByTestId('worksheet-key-x')).toBeTruthy();
    expect(screen.getByTestId('worksheet-submit')).toBeEnabled();
  });
  it('the store tells each fold and unfold once, with why (D121)', async () => {
    const told: [boolean, string][] = [];
    const store = new DockStore((folded, via) => told.push([folded, via]));
    // No line in the dock: nothing to fold, nothing told.
    expect(store.fold(true, 'help')).toBe(false);
    store.put('a', null);
    expect(store.fold(true, 'help')).toBe(true);
    expect(store.fold(true, 'scroll')).toBe(false);
    expect(store.fold(false, 'tap')).toBe(true);
    // Another line starts unfolded, without a note.
    store.fold(true, 'scroll');
    store.put('b', null);
    expect(store.get().folded).toBe(false);
    expect(told).toEqual([
      [true, 'help'],
      [false, 'tap'],
      [true, 'scroll'],
    ]);
  });
});
