import { VoiceIntent } from '../models/VoiceIntent';
import { LLMAdapter, ScreenContext, STTAdapter, TTSAdapter } from '../types';

/**
 * Orchestrates the STT → LLM → TTS pipeline.
 * V1 operates sequentially (STT final → LLM interpret → return intent).
 * Streaming (STT chunks → LLM tokens → TTS sentences) is the V2 target.
 */
export class VoicePipeline {
  private transcriptResolve: ((text: string) => void) | null = null;

  constructor(
    private stt: STTAdapter,
    private llm: LLMAdapter,
    private tts?: TTSAdapter,
  ) {
    // Wire STT callbacks
    this.stt.onFinal = (text: string) => {
      if (this.transcriptResolve) {
        this.transcriptResolve(text);
        this.transcriptResolve = null;
      }
    };
    this.stt.onError = (err: Error) => {
      if (this.transcriptResolve) {
        this.transcriptResolve('');
        this.transcriptResolve = null;
      }
      console.error('[VoicePipeline] STT error:', err.message);
    };
  }

  async startListening(): Promise<void> {
    return this.stt.start();
  }

  async stopListening(): Promise<string> {
    return new Promise<string>((resolve) => {
      this.transcriptResolve = resolve;
      this.stt.stop().catch(() => {
        resolve('');
        this.transcriptResolve = null;
      });
    });
  }

  async interpret(transcript: string, context?: ScreenContext): Promise<VoiceIntent> {
    return this.llm.interpret(transcript, context);
  }

  async speak(text: string, locale?: string): Promise<void> {
    if (this.tts) {
      return this.tts.speak(text, locale);
    }
  }

  async stopSpeaking(): Promise<void> {
    if (this.tts) {
      return this.tts.stop();
    }
  }
}
