import { VoiceIntent } from '../models/VoiceIntent';
import { LLMAdapter, ScreenContext } from '../types';

/**
 * Built-in fallback LLMAdapter that uses regex patterns to parse intents.
 * Works out of the box without an actual LLM. Supports Spanish and English commands.
 */
export class RegexIntentParser implements LLMAdapter {
  onToken?: (token: string) => void;

  async interpret(utterance: string, _context?: ScreenContext): Promise<VoiceIntent> {
    return this.parseIntent(utterance);
  }

  private parseIntent(transcript: string): VoiceIntent {
    const lower = transcript.toLowerCase().trim();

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
}
