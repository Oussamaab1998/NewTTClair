/**
 * The recognizer as the screens use it (docs/VOICE_PLAN.md): the phone's
 * (`NativeSpeechLine`), or a fake in tests. One listening at a time.
 */
import { PermissionsAndroid, Platform } from 'react-native';

import NativeSpeechLine from '../native/NativeSpeechLine';

export interface Listening {
  /** The recognizer hears from now on: before, his words would be lost. */
  onReady: () => void;
  /** Words so far, best first; `final` once he stopped. */
  onResult: (transcripts: string[], final: boolean) => void;
  /** Microphone level 0..1. */
  onLevel: (level: number) => void;
  onError: (code: string) => void;
  onEnd: () => void;
}

/**
 * ready: French works now; download: the phone can download French first
 * (the mic shows and offers it); none: no mic.
 */
export type VoiceStatus = 'ready' | 'download' | 'none';
export type DownloadResult = 'done' | 'scheduled' | 'started' | 'failed';

export interface SpeechEngine {
  /** Whether the mic shows: French on the phone (or, in dev, on a server). */
  status(): Promise<VoiceStatus>;
  /** Downloads French for the phone's own recognizer (Android 13+). */
  download(onProgress: (percent: number) => void): Promise<DownloadResult>;
  /** Asks once; false when he refused. */
  permission(): Promise<boolean>;
  /** Starts listening; returns a function that stops the callbacks. */
  start(hints: readonly string[], on: Listening): () => void;
  stop(): void;
  cancel(): void;
}

export const LOCALE = 'fr-FR';

export interface NativeOptions {
  /**
   * Dev (`-devVoiceFile a.aiff,b.aiff`): read these audio files instead of the
   * microphone, the next one at each listening (simulator checks).
   */
  audioFile?: string | null;
  /** Dev (`-devVoice server`): allow the recognizer's server (the simulator). */
  allowServer?: boolean;
  /** Dev (`-devVoiceHints off`): no exercise hints (to measure what they change). */
  noHints?: boolean;
}

/** The phone's recognizer, or null where it is not built in. */
export function nativeSpeech(opts: NativeOptions = {}): SpeechEngine | null {
  const mod = NativeSpeechLine;
  if (!mod) {
    return null;
  }
  const onDeviceOnly = opts.allowServer !== true;
  const files = (opts.audioFile ?? '').split(',').filter(f => f.length > 0);
  let played = 0;
  let cached: Promise<VoiceStatus> | null = null;
  return {
    status() {
      cached ??= mod
        .availability(LOCALE)
        .then((a): VoiceStatus => {
          if (a.available && (a.onDevice || !onDeviceOnly)) {
            return 'ready';
          }
          return a.downloadable ? 'download' : 'none';
        })
        .catch((): VoiceStatus => 'none');
      return cached;
    },
    async download(onProgress) {
      const sub = mod.onDownload(p => onProgress(p));
      try {
        const r = await mod.downloadLanguage(LOCALE);
        const result: DownloadResult =
          r === 'done' || r === 'scheduled' || r === 'started' ? r : 'failed';
        // Ask the phone again next time (done: it is ready now).
        cached = result === 'done' ? Promise.resolve('ready') : null;
        return result;
      } catch {
        return 'failed';
      } finally {
        sub.remove();
      }
    },
    async permission() {
      if (Platform.OS === 'android') {
        const r = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        );
        return r === PermissionsAndroid.RESULTS.GRANTED;
      }
      return (await mod.requestPermission()) === 'granted';
    },
    start(hints, on) {
      const subs = [
        mod.onReady(() => on.onReady()),
        mod.onResult(r => on.onResult([...r.transcripts], r.final)),
        mod.onLevel(l => on.onLevel(l)),
        mod.onError(e => {
          // French is not on this phone (Android 12 cannot tell before):
          // the mic hides from now on.
          if (e.code === 'no_on_device') {
            cached = Promise.resolve('none');
          }
          on.onError(e.code);
        }),
        mod.onEnd(() => on.onEnd()),
      ];
      mod.start({
        locale: LOCALE,
        hints: opts.noHints ? [] : [...hints],
        onDeviceOnly,
        audioFile: files.length > 0 ? files[played++ % files.length]! : '',
      });
      return () => subs.forEach(s => s.remove());
    },
    stop: () => mod.stop(),
    cancel: () => mod.cancel(),
  };
}

/**
 * A scripted recognizer for tests and demos: each `start` plays the next
 * script (the words he says, then the end).
 */
export function fakeSpeech(
  scripts: readonly (readonly string[] | { error: string })[],
  {
    available = true,
    permission = true,
    download = null,
    slowStart = false,
  }: {
    available?: boolean;
    permission?: boolean;
    /** French must be downloaded first; the download ends so. */
    download?: DownloadResult | null;
    /** The recognizer is not ready at once: call `ready()` (a cold Android). */
    slowStart?: boolean;
  } = {},
): SpeechEngine & { started: (readonly string[])[]; ready: () => void } {
  let next = 0;
  let downloaded = false;
  let current: Listening | null = null;
  const started: (readonly string[])[] = [];
  /** Plays the script of the current listening once the recognizer is ready. */
  let play: (() => void) | null = null;
  const ready = () => {
    const p = play;
    play = null;
    p?.();
  };
  const finish = () => {
    const on = current;
    current = null;
    on?.onEnd();
  };
  return {
    started,
    ready,
    status: async () =>
      !available ? 'none' : download && !downloaded ? 'download' : 'ready',
    async download(onProgress) {
      onProgress(50);
      const result = download ?? 'failed';
      downloaded = result === 'done';
      return result;
    },
    permission: async () => permission,
    start(hints, on) {
      started.push(hints);
      current = on;
      const script = scripts[next] ?? [];
      next += 1;
      if ('error' in script) {
        on.onError(script.error);
        finish();
        return () => {
          current = null;
        };
      }
      play = () => {
        on.onReady();
        if (script.length > 0) {
          on.onLevel(0.5);
          on.onResult([...script], false);
        }
      };
      if (!slowStart) {
        ready();
      }
      return () => {
        current = null;
        play = null;
      };
    },
    stop() {
      const on = current;
      const script = scripts[next - 1];
      if (on && script && !('error' in script)) {
        on.onResult([...script], true);
      }
      finish();
    },
    cancel: finish,
  };
}
