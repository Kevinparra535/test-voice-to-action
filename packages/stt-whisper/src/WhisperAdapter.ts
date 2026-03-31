import type { STTAdapter } from '@rn-voice-a11y/core';

export type WhisperAdapterOptions = {
  model: string;
  language?: string;
};

export class WhisperAdapter implements STTAdapter {
  onPartial: (text: string, confidence: number) => void = () => {};
  onFinal: (text: string) => void = () => {};
  onError: (err: Error) => void = () => {};

  private options: WhisperAdapterOptions;

  constructor(options: WhisperAdapterOptions) {
    this.options = options;
  }

  async start(): Promise<void> {
    // TODO: Initialize whisper context using dynamic import('whisper.rn'),
    // load the model specified in this.options.model, and start realtime
    // transcription. Forward partial results to this.onPartial and errors
    // to this.onError.
    const _whisper = await import('whisper.rn');
    void _whisper;
  }

  async stop(): Promise<void> {
    // TODO: Stop the realtime transcription session and fire this.onFinal
    // with the accumulated transcript.
  }
}
