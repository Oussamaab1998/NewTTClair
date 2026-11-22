/**
 * The native recognizer as the screens see it (src/voice/speech.ts), with the
 * Turbo module replaced by a fake that plays its events.
 */
type Handler = (value: unknown) => void;

interface FakeModule {
  handlers: Record<string, Handler[]>;
  availability: jest.Mock;
  downloadLanguage: jest.Mock;
  start: jest.Mock;
}

// Built inside the factory: jest.mock runs before the imports below.
jest.mock('../native/NativeSpeechLine', () => {
  const handlers: Record<string, Handler[]> = {};
  const on =
    (name: string) =>
    (h: Handler): { remove: () => void } => {
      (handlers[name] ??= []).push(h);
      return {
        remove: () => {
          handlers[name] = (handlers[name] ?? []).filter(x => x !== h);
        },
      };
    };
  return {
    __esModule: true,
    default: {
      handlers,
      onReady: on('onReady'),
      onResult: on('onResult'),
      onLevel: on('onLevel'),
      onError: on('onError'),
      onEnd: on('onEnd'),
      onDownload: on('onDownload'),
      availability: jest.fn(async () => ({
        available: true,
        onDevice: true,
        downloadable: false,
      })),
      downloadLanguage: jest.fn(async () => 'done'),
      requestPermission: jest.fn(async () => 'granted'),
      start: jest.fn(),
      stop: jest.fn(),
      cancel: jest.fn(),
    },
  };
});

import NativeSpeechLine from '../native/NativeSpeechLine';
import { LOCALE, nativeSpeech } from './speech';

const mockModule = NativeSpeechLine as unknown as FakeModule;
const emit = (name: string, value?: unknown) =>
  (mockModule.handlers[name] ?? []).forEach(h => h(value));

const listening = () => ({
  onReady: jest.fn(),
  onResult: jest.fn(),
  onLevel: jest.fn(),
  onError: jest.fn(),
  onEnd: jest.fn(),
});

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mockModule.handlers).forEach(k => delete mockModule.handlers[k]);
});

describe('nativeSpeech', () => {
  it('the mic shows where the phone recognizes French on the device, or can download it', async () => {
    expect(await nativeSpeech()!.status()).toBe('ready');
    expect(mockModule.availability).toHaveBeenCalledWith(LOCALE);
    mockModule.availability.mockResolvedValueOnce({
      available: true,
      onDevice: false,
      downloadable: false,
    });
    expect(await nativeSpeech()!.status()).toBe('none');
    mockModule.availability.mockResolvedValueOnce({
      available: true,
      onDevice: false,
      downloadable: true,
    });
    expect(await nativeSpeech()!.status()).toBe('download');
  });

  it('downloads French with its progress; then it is ready', async () => {
    mockModule.availability.mockResolvedValueOnce({
      available: true,
      onDevice: false,
      downloadable: true,
    });
    const speech = nativeSpeech()!;
    expect(await speech.status()).toBe('download');
    mockModule.downloadLanguage.mockImplementationOnce(async () => {
      emit('onDownload', 40);
      return 'done';
    });
    const progress = jest.fn();
    expect(await speech.download(progress)).toBe('done');
    expect(mockModule.downloadLanguage).toHaveBeenCalledWith(LOCALE);
    expect(progress).toHaveBeenCalledWith(40);
    expect(await speech.status()).toBe('ready');
    // An answer it does not know is a failure; a throw too.
    mockModule.downloadLanguage.mockResolvedValueOnce('unsupported');
    expect(await speech.download(progress)).toBe('failed');
    mockModule.downloadLanguage.mockRejectedValueOnce(new Error('x'));
    expect(await speech.download(progress)).toBe('failed');
  });

  it('starts on the device, with the hints, and passes the events on', () => {
    const speech = nativeSpeech()!;
    const l = listening();
    const stop = speech.start(['puissance', 'sur'], l);
    expect(mockModule.start).toHaveBeenCalledWith({
      locale: LOCALE,
      hints: ['puissance', 'sur'],
      onDeviceOnly: true,
      audioFile: '',
    });
    expect(l.onReady).not.toHaveBeenCalled();
    emit('onReady');
    expect(l.onReady).toHaveBeenCalledTimes(1);
    emit('onResult', { transcripts: ['x plus un'], final: false });
    emit('onLevel', 0.4);
    emit('onEnd');
    expect(l.onResult).toHaveBeenCalledWith(['x plus un'], false);
    expect(l.onLevel).toHaveBeenCalledWith(0.4);
    expect(l.onEnd).toHaveBeenCalled();
    stop();
    emit('onResult', { transcripts: ['late'], final: true });
    expect(l.onResult).toHaveBeenCalledTimes(1);
  });

  it('after «French is not on this phone», the mic hides', async () => {
    const speech = nativeSpeech()!;
    expect(await speech.status()).toBe('ready');
    const l = listening();
    speech.start([], l);
    emit('onError', { code: 'no_on_device', message: '' });
    expect(l.onError).toHaveBeenCalledWith('no_on_device');
    expect(await speech.status()).toBe('none');
  });
});
