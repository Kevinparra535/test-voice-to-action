import type { IntentSchema, LLMAdapter, ScreenContext, VoiceIntent } from '@rn-voice-a11y/core';

export interface LlamaAdapterOptions {
  modelPath: string;
  schema: IntentSchema;
}

/**
 * LLM adapter using llama.rn for on-device intent parsing.
 * Supports Phi-3 Mini 3.8B and Llama 3.2 1B models.
 * Cross-platform: works on both iOS and Android.
 */
export class LlamaAdapter implements LLMAdapter {
  onToken?: (token: string) => void;

  private modelPath: string;
  private schema: IntentSchema;

  constructor(options: LlamaAdapterOptions) {
    this.modelPath = options.modelPath;
    this.schema = options.schema;
  }

  async interpret(utterance: string, _context?: ScreenContext): Promise<VoiceIntent> {
    // TODO: Initialize llama.rn context with this.modelPath
    // TODO: Build prompt with schema constraints + utterance
    // TODO: Run inference, parse structured output
    // TODO: Stream tokens via this.onToken if provided

    // Placeholder — will be replaced with actual llama.rn integration
    return { action: 'unknown', utterance };
  }
}
