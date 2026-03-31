import { Platform } from 'react-native';
import type {
  LLMAdapter,
  IntentSchema,
  ScreenContext,
} from '@rn-voice-a11y/core';
import type { VoiceIntent } from '@rn-voice-a11y/core';

export type GeminiNanoAdapterOptions = {
  schema: IntentSchema;
};

/**
 * On-device LLM adapter powered by Gemini Nano via Android AICore.
 * Currently Android-only; throws on other platforms.
 */
export class GeminiNanoAdapter implements LLMAdapter {
  private schema: IntentSchema;

  onToken?: (token: string) => void;

  constructor(options: GeminiNanoAdapterOptions) {
    this.schema = options.schema;
  }

  async interpret(
    utterance: string,
    context?: ScreenContext,
  ): Promise<VoiceIntent> {
    if (Platform.OS !== 'android') {
      throw new Error(
        'GeminiNanoAdapter is only supported on Android. ' +
          'Use a cloud-based LLM adapter on other platforms.',
      );
    }

    // TODO: Integrate with Android AICore / Gemini Nano native module.
    // 1. Build prompt from this.schema and context
    // 2. Call AICore inference via NativeModules
    // 3. Parse structured JSON response into VoiceIntent
    // 4. Stream tokens via this.onToken if provided

    return { action: 'unknown', utterance };
  }
}
