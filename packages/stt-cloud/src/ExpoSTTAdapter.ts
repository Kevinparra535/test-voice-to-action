import type { STTAdapter } from '@rn-voice-a11y/core';
import ExpoSpeechRecognitionModule, {
  ExpoSpeechRecognitionNativeEventMap,
} from 'expo-speech-recognition';

export interface ExpoSTTAdapterOptions {
  /** BCP-47 language tag, e.g. 'en-US', 'es-CO'. Defaults to 'es-CO'. */
  lang?: string;
}

/**
 * Cloud-based STT adapter that wraps `expo-speech-recognition`.
 *
 * Implements the {@link STTAdapter} interface from `@rn-voice-a11y/core`.
 */
export class ExpoSTTAdapter implements STTAdapter {
  private lang: string;

  onPartial?: (text: string, confidence: number) => void;
  onFinal: (text: string) => void = () => {};
  onError: (err: Error) => void = () => {};

  constructor(options: ExpoSTTAdapterOptions = {}) {
    this.lang = options.lang ?? 'es-CO';
  }

  async start(): Promise<void> {
    const { granted } =
      await ExpoSpeechRecognitionModule.requestPermissionsAsync();

    if (!granted) {
      this.onError(new Error('Microphone permission not granted'));
      return;
    }

    this.addListeners();

    ExpoSpeechRecognitionModule.start({
      lang: this.lang,
      interimResults: true,
      continuous: false,
    });
  }

  async stop(): Promise<void> {
    ExpoSpeechRecognitionModule.stop();
  }

  // ── Private ────────────────────────────────────────────────────────────────

  private addListeners(): void {
    ExpoSpeechRecognitionModule.addListener('result', (event) => {
      const result = event.results[event.resultIndex];
      if (!result) return;

      const transcript = result[0]?.transcript ?? '';
      const confidence = result[0]?.confidence ?? 0;

      if (result.isFinal) {
        this.onFinal(transcript);
      } else {
        this.onPartial?.(transcript, confidence);
      }
    });

    ExpoSpeechRecognitionModule.addListener('error', (event) => {
      this.onError(new Error(event.error ?? 'Unknown speech recognition error'));
    });
  }
}
