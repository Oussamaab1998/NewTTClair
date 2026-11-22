/**
 * «Dis ta ligne» on the Worksheet (docs/VOICE_PLAN.md), with a scripted
 * recognizer: the mic beside a line with x, the words while he speaks,
 * «C'est ça ?», and the picked reading in his line. Nothing is judged before
 * «Valider».
 */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import '../i18n';
import i18n from '../i18n';
import type { SheetStep } from '../lesson/worksheet/model';
import { pieceTiles } from '../lesson/worksheet/pieces';
import { Worksheet } from '../lesson/worksheet/Worksheet';
import { SpeechProvider } from './SpeechContext';
import { fakeSpeech, type Listening, type SpeechEngine } from './speech';

const STEP: SheetStep = { id: 'rewrite', label: { fr: 'f(−x)' } };
const F = 'e^x/(1+e^(2x))';

async function renderWith(
  engine: SpeechEngine | null,
  onSubmit = jest.fn(),
  letters: 'x' | 'none' = 'x',
) {
  await render(
    <SpeechProvider engine={engine}>
      <Worksheet
        step={STEP}
        prompt={null}
        lines={[]}
        tiles={pieceTiles([F], [])}
        scaffold={null}
        {...(letters === 'x' && { letters })}
        onSubmit={onSubmit}
      />
    </SpeechProvider>,
  );
  return onSubmit;
}

const tapMic = async () => {
  const mic = await screen.findByTestId('worksheet-mic');
  await fireEvent(mic, 'pressIn');
  await fireEvent(mic, 'pressOut');
};

beforeAll(() => i18n.changeLanguage('fr'));

describe('Dis ta ligne', () => {
  it('he says the line, picks the second reading, and it is his line', async () => {
    const engine = fakeSpeech([['e puissance x plus un']]);
    const onSubmit = await renderWith(engine);
    await tapMic();
    // While he speaks: his words, in place of the keys.
    expect(screen.getByTestId('worksheet-voice-words')).toHaveTextContent(
      'e puissance x plus un',
    );
    expect(screen.queryByTestId('worksheet-key-x')).toBeNull();
    // The exercise's words are the recognizer's hints.
    expect(engine.started[0]).toEqual(
      expect.arrayContaining(['puissance', 'e puissance deux x']),
    );
    await fireEvent.press(screen.getByTestId('worksheet-voice-done'));
    // «C'est ça ?»: e^x + 1 first, e^{x+1} second; nothing judged.
    expect(screen.getByTestId('worksheet-voice-heard')).toHaveTextContent(
      '« e puissance x plus un »',
    );
    expect(screen.getByTestId('worksheet-voice-candidate-0')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-voice-candidate-1'));
    // Back to the keys, his line written; «Valider» sends it as typed.
    expect(screen.getByTestId('worksheet-key-x')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-submit'));
    const [raw, info] = onSubmit.mock.calls[0]!;
    expect(raw).toBe('e^(x+1)');
    expect(info.keys).toEqual([
      'heard:e puissance x plus un',
      'voice_pick:1',
      'voice:e^(x+1)',
    ]);
  });
  it('«Un instant…» until the recognizer hears (a cold Android takes seconds)', async () => {
    const engine = fakeSpeech([['e puissance x']], { slowStart: true });
    await renderWith(engine);
    await tapMic();
    expect(screen.getByTestId('worksheet-voice-wait')).toBeTruthy();
    expect(screen.getByText(i18n.t('worksheet.voice.wait'))).toBeTruthy();
    expect(screen.getByText(i18n.t('worksheet.voice.waitHint'))).toBeTruthy();
    expect(screen.queryByText(i18n.t('worksheet.voice.listening'))).toBeNull();
    await act(async () => engine.ready());
    expect(screen.queryByTestId('worksheet-voice-wait')).toBeNull();
    expect(screen.getByText(i18n.t('worksheet.voice.listening'))).toBeTruthy();
    expect(screen.getByTestId('worksheet-voice-words')).toHaveTextContent(
      'e puissance x',
    );
    // «J'ai fini» works as before.
    await fireEvent.press(screen.getByTestId('worksheet-voice-done'));
    expect(screen.getByTestId('worksheet-voice-candidate-0')).toHaveProp(
      'accessibilityLabel',
      'e^(x)',
    );
  });
  it('the first words count as ready, even without the ready news', async () => {
    // A recognizer that sends words but never says it is ready.
    let on: Listening | null = null;
    const engine: SpeechEngine = {
      ...fakeSpeech([]),
      start: (_hints, listening) => {
        on = listening;
        return () => undefined;
      },
    };
    await renderWith(engine);
    await tapMic();
    expect(screen.getByTestId('worksheet-voice-wait')).toBeTruthy();
    await act(async () => on?.onResult(['e puissance x'], false));
    expect(screen.queryByTestId('worksheet-voice-wait')).toBeNull();
    expect(screen.getByTestId('worksheet-voice-words')).toHaveTextContent(
      'e puissance x',
    );
  });
  it("words it cannot read: «je n'ai pas compris», then «Redire» listens again", async () => {
    const engine = fakeSpeech([['bonjour'], ['e puissance x']]);
    await renderWith(engine);
    await tapMic();
    await fireEvent.press(screen.getByTestId('worksheet-voice-done'));
    expect(screen.getByTestId('worksheet-voice-none')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-voice-again'));
    await fireEvent.press(screen.getByTestId('worksheet-voice-done'));
    expect(screen.getByTestId('worksheet-voice-candidate-0')).toHaveProp(
      'accessibilityLabel',
      'e^(x)',
    );
  });
  it('a refused microphone says where to allow it; «Clavier» goes back', async () => {
    await renderWith(fakeSpeech([], { permission: false }));
    await tapMic();
    expect(screen.getByTestId('worksheet-voice-error')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-voice-keyboard'));
    expect(screen.getByTestId('worksheet-key-x')).toBeTruthy();
  });
  it("nothing heard: «je n'ai rien entendu»", async () => {
    await renderWith(fakeSpeech([{ error: 'no_speech' }]));
    await tapMic();
    expect(screen.getByTestId('worksheet-voice-error')).toBeTruthy();
  });
  it('French not on this phone: it says so, and the keyboard is the way', async () => {
    await renderWith(fakeSpeech([{ error: 'no_on_device' }]));
    await tapMic();
    expect(screen.getByTestId('worksheet-voice-error')).toBeTruthy();
    expect(
      screen.getByText(i18n.t('worksheet.voice.error.no_on_device')),
    ).toBeTruthy();
  });
  it('French not on the phone: the mic offers the download, then he says his line', async () => {
    const engine = fakeSpeech([['e puissance x']], { download: 'done' });
    await renderWith(engine);
    await tapMic();
    expect(screen.getByTestId('worksheet-voice-download')).toBeTruthy();
    // Nothing listens before French is there.
    expect(engine.started).toHaveLength(0);
    await fireEvent.press(screen.getByTestId('worksheet-voice-download-start'));
    expect(
      await screen.findByTestId('worksheet-voice-downloaded'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId('worksheet-voice-say'));
    expect(await screen.findByTestId('worksheet-voice-listening')).toBeTruthy();
    expect(engine.started).toHaveLength(1);
  });
  it('«Plus tard» goes back to the keys; a failed download can be retried', async () => {
    await renderWith(fakeSpeech([], { download: 'failed' }));
    await tapMic();
    await fireEvent.press(screen.getByTestId('worksheet-voice-download-later'));
    expect(screen.getByTestId('worksheet-key-x')).toBeTruthy();
    await tapMic();
    await fireEvent.press(screen.getByTestId('worksheet-voice-download-start'));
    expect(
      await screen.findByTestId('worksheet-voice-download-retry'),
    ).toBeTruthy();
    expect(screen.queryByTestId('worksheet-voice-say')).toBeNull();
  });
  it('a download that waits for Wi-Fi says so, and the keyboard is the way', async () => {
    await renderWith(fakeSpeech([], { download: 'scheduled' }));
    await tapMic();
    await fireEvent.press(screen.getByTestId('worksheet-voice-download-start'));
    expect(
      await screen.findByText(i18n.t('worksheet.voice.download.scheduled')),
    ).toBeTruthy();
    expect(screen.queryByTestId('worksheet-voice-say')).toBeNull();
  });
  it('no mic without a recognizer, where the phone cannot, or on a probability line', async () => {
    await renderWith(null);
    expect(screen.queryByTestId('worksheet-mic')).toBeNull();
    await renderWith(fakeSpeech([], { available: false }));
    expect(screen.queryByTestId('worksheet-mic')).toBeNull();
    await renderWith(fakeSpeech([]), jest.fn(), 'none');
    expect(screen.queryByTestId('worksheet-mic')).toBeNull();
  });
});
