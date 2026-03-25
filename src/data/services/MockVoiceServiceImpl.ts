import { injectable } from 'inversify';

import { VoiceIntent } from '@/domain/models/VoiceIntent';
import { VoiceService } from '@/domain/services/VoiceService';

@injectable()
export class MockVoiceServiceImpl implements VoiceService {
  async startListening(): Promise<void> {
    // No-op: real implementation would start whisper.rn
  }

  async stopListening(): Promise<string> {
    // No-op: transcript is injected via VoiceViewModel.processTranscript()
    return '';
  }

  parseIntent(transcript: string): VoiceIntent {
    const lower = transcript.toLowerCase().trim();

    // Change greeting
    const greetMatch = lower.match(
      /(?:cambiar saludo a|saludo|saludar con|greeting)\s+(.+)/,
    );
    if (greetMatch) {
      return { action: 'change_greeting', value: greetMatch[1].trim() };
    }

    // Navigate
    const navMatch = lower.match(/(?:ir a|go to|navegar a|abrir)\s+(.+)/);
    if (navMatch) {
      const screen = navMatch[1].trim();
      return { action: 'navigate', screen: this.capitalizeFirst(screen) };
    }

    // Tap
    const tapMatch = lower.match(/(?:pulsar|presionar|tap|press|tocar)\s+(.+)/);
    if (tapMatch) {
      return { action: 'tap', label: tapMatch[1].trim() };
    }

    // Fill
    const fillMatch = lower.match(
      /(?:escribir|escriber|type|fill|llenar)\s+(.+?)\s+(?:en|in)\s+(.+)/,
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
    console.log(`[TTS Mock]: ${text}`);
  }

  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}
