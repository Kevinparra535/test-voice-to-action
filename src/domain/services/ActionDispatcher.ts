import { VoiceIntent } from '@/domain/models/VoiceIntent';

export interface ActionDispatcher {
  execute(intent: VoiceIntent): Promise<string>;
}
