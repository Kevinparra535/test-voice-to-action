import { TTSAdapter } from '../types';

/**
 * Default TTS adapter using expo-speech.
 * Lightweight and universal — works on iOS, Android, and web.
 */
export class ExpoTTSAdapter implements TTSAdapter {
  private defaultLocale: string;

  constructor(locale = 'es-CO') {
    this.defaultLocale = locale;
  }

  async speak(text: string, locale?: string): Promise<void> {
    // Dynamic import to avoid hard dependency — expo-speech is a peer dep
    const Speech = await import('expo-speech');

    await Speech.stop();

    return new Promise<void>((resolve) => {
      Speech.speak(text, {
        language: locale ?? this.defaultLocale,
        onDone: resolve,
        onError: () => resolve(),
      });
    });
  }

  async stop(): Promise<void> {
    const Speech = await import('expo-speech');
    await Speech.stop();
  }
}
