/**
 * The speech recognizer of the phone, for «Dis ta ligne» (docs/VOICE_PLAN.md).
 * A Turbo Native Module (app codegen `TteclairSpecs`): iOS
 * `ios/NewTTClair/SpeechLine/RCTSpeechLine.mm`, Android
 * `android/app/src/main/java/com/newttclair/speech/`.
 *
 * Nothing is recorded: the audio goes to the recognizer and is dropped; only
 * the words come back. `onDeviceOnly` asks the phone not to send audio out.
 */
import type { CodegenTypes, TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type SpeechAvailability = {
  /** A recognizer for this language exists and can run now. */
  available: boolean;
  /** It can run on the phone, without sending audio out. */
  onDevice: boolean;
  /**
   * Not on the phone yet, but the phone can download this language for its
   * on-device recognizer (Android 13+; always false on iOS).
   */
  downloadable: boolean;
};

export type SpeechOptions = {
  /** BCP 47, «fr-FR». */
  locale: string;
  /** Words and phrases to expect (Apple: up to about 100 short phrases). */
  hints: string[];
  /** Refuse to run when the phone cannot recognize on the device. */
  onDeviceOnly: boolean;
  /** A file to read instead of the microphone (simulator checks); '' for the microphone. */
  audioFile: string;
};

export type SpeechResult = {
  /** Best first (up to 3). */
  transcripts: string[];
  /** The last result of this listening. */
  final: boolean;
};

export type SpeechError = {
  /** no_permission | no_on_device | not_available | no_speech | audio | failed */
  code: string;
  message: string;
};

export interface Spec extends TurboModule {
  /**
   * The recognizer hears from now on (Android: `onReadyForSpeech`, which can
   * take seconds the first time after the phone starts). Once per listening.
   */
  readonly onReady: CodegenTypes.EventEmitter<void>;
  readonly onResult: CodegenTypes.EventEmitter<SpeechResult>;
  /** The microphone level, 0 to 1, about 10 times a second. */
  readonly onLevel: CodegenTypes.EventEmitter<number>;
  readonly onError: CodegenTypes.EventEmitter<SpeechError>;
  /** The listening is over (after the final result, an error or a cancel). */
  readonly onEnd: CodegenTypes.EventEmitter<void>;
  /** The language download, 0 to 100 (Android 14+ reports it). */
  readonly onDownload: CodegenTypes.EventEmitter<number>;
  availability(locale: string): Promise<SpeechAvailability>;
  /** iOS: microphone and speech recognition ('granted' | 'denied'). Android asks from JS. */
  requestPermission(): Promise<string>;
  /**
   * Downloads the language for on-device recognition: 'done' | 'scheduled'
   * (waits for Wi-Fi) | 'started' (Android 13: no news after) | 'failed' |
   * 'unsupported' (iOS, Android 12 and older).
   */
  downloadLanguage(locale: string): Promise<string>;
  start(options: SpeechOptions): void;
  /** Stop listening: the final result follows. */
  stop(): void;
  /** Stop and drop the result. */
  cancel(): void;
}

/** Null where the module is not built in (tests, an old binary). */
export default TurboModuleRegistry.get<Spec>('SpeechLine');
