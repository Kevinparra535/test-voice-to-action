import { injectable } from 'inversify';
import * as Speech from 'expo-speech';
import {
  ExpoSpeechRecognitionModule,
  type ExpoSpeechRecognitionResultEvent,
} from 'expo-speech-recognition';

import { VoiceIntent } from '@/domain/models/VoiceIntent';
import { VoiceService } from '@/domain/services/VoiceService';

@injectable()
export class ExpoVoiceServiceImpl implements VoiceService {
  private resolveTranscript: ((transcript: string) => void) | null = null;

  async startListening(): Promise<void> {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      throw new Error('Permiso de micrófono denegado');
    }

    ExpoSpeechRecognitionModule.start({
      lang: 'es-CO',
      interimResults: false,
      maxAlternatives: 1,
    });
  }

  async stopListening(): Promise<string> {
    return new Promise<string>((resolve) => {
      this.resolveTranscript = resolve;

      const onResult = (event: ExpoSpeechRecognitionResultEvent) => {
        if (event.isFinal && event.results[0]) {
          const transcript = event.results[0].transcript;
          cleanup();
          resolve(transcript);
        }
      };

      const onError = () => {
        cleanup();
        resolve('');
      };

      const cleanup = () => {
        this.resolveTranscript = null;
        ExpoSpeechRecognitionModule.removeAllListeners('result');
        ExpoSpeechRecognitionModule.removeAllListeners('error');
      };

      ExpoSpeechRecognitionModule.addListener('result', onResult);
      ExpoSpeechRecognitionModule.addListener('error', onError);

      ExpoSpeechRecognitionModule.stop();
    });
  }

  parseIntent(transcript: string): VoiceIntent {
    const lower = transcript.toLowerCase().trim();

    // Change greeting
    const greetMatch = /(?:cambiar saludo a|saludo|saludar con|greeting)\s+(.+)/.exec(lower);
    if (greetMatch) {
      return { action: 'change_greeting', value: greetMatch[1].trim() };
    }

    // Navigate
    const navMatch = /(?:ir a|go to|navegar a|abrir)\s+(.+)/.exec(lower);
    if (navMatch) {
      const screen = navMatch[1].trim();
      return { action: 'navigate', screen: screen.charAt(0).toUpperCase() + screen.slice(1) };
    }

    // Tap
    const tapMatch = /(?:pulsar|presionar|tap|press|tocar)\s+(.+)/.exec(lower);
    if (tapMatch) {
      return { action: 'tap', label: tapMatch[1].trim() };
    }

    // Fill
    const fillMatch = /(?:escribir|escriber|type|fill|llenar)\s+(.+?)\s+(?:en|in)\s+(.+)/.exec(
      lower,
    );
    if (fillMatch) {
      return { action: 'fill', value: fillMatch[1].trim(), field: fillMatch[2].trim() };
    }

    // Confirm
    if (/^(confirmar|sí|si|yes|confirm|aceptar|ok)$/i.test(lower)) {
      return { action: 'confirm' };
    }

    // Cancel
    if (/^(cancelar|no|cancel|salir|volver)$/i.test(lower)) {
      return { action: 'cancel' };
    }

    // Read screen
    if (/(?:leer pantalla|read screen|qué hay|que hay|leer)/.test(lower)) {
      return { action: 'read_screen' };
    }

    return { action: 'unknown', utterance: transcript };
  }

  async speak(text: string): Promise<void> {
    // Detener cualquier audio previo
    await Speech.stop();

    return new Promise<void>((resolve) => {
      Speech.speak(text, {
        language: 'es-CO',
        onDone: resolve,
        onError: () => resolve(),
      });
    });
  }
}
