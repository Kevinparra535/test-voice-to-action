import { VoiceIntent } from '@/domain/models/VoiceIntent';

export interface VoiceService {
  startListening(): Promise<void>;
  stopListening(): Promise<string>;
  parseIntent(transcript: string): VoiceIntent;
  speak(text: string): Promise<void>;
}
