import {
  ExpoSpeechRecognitionModule,
  type ExpoSpeechRecognitionResultEvent,
} from 'expo-speech-recognition';

import type { STTAdapter } from '@rn-voice-a11y/core';

/**
 * Demo app STT adapter using expo-speech-recognition.
 * In production, this would be replaced by @rn-voice-a11y/stt-whisper or similar.
 */
class DemoExpoSTTAdapter implements STTAdapter {
  onPartial?: (text: string, confidence: number) => void;
  onFinal: (text: string) => void = () => {};
  onError: (err: Error) => void = () => {};

  async start(): Promise<void> {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      this.onError(new Error('Permiso de micrófono denegado'));
      return;
    }

    ExpoSpeechRecognitionModule.start({
      lang: 'es-CO',
      interimResults: false,
      maxAlternatives: 1,
    });
  }

  async stop(): Promise<void> {
    const onResult = (event: ExpoSpeechRecognitionResultEvent) => {
      if (event.isFinal && event.results[0]) {
        cleanup();
        this.onFinal(event.results[0].transcript);
      }
    };

    const onError = () => {
      cleanup();
      this.onFinal('');
    };

    const cleanup = () => {
      ExpoSpeechRecognitionModule.removeAllListeners('result');
      ExpoSpeechRecognitionModule.removeAllListeners('error');
    };

    ExpoSpeechRecognitionModule.addListener('result', onResult);
    ExpoSpeechRecognitionModule.addListener('error', onError);

    ExpoSpeechRecognitionModule.stop();
  }
}

export const demoSTTAdapter = new DemoExpoSTTAdapter();
