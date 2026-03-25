import { inject, injectable } from 'inversify';

import { TYPES } from '@/config/types';
import { VoiceIntent } from '@/domain/models/VoiceIntent';
import { VoiceService } from '@/domain/services/VoiceService';
import { UseCase } from '@/domain/useCases/UseCase';

@injectable()
export class ProcessVoiceCommandUseCase implements UseCase<string, VoiceIntent> {
  constructor(@inject(TYPES.VoiceService) private voiceService: VoiceService) {}

  run(transcript: string): VoiceIntent {
    return this.voiceService.parseIntent(transcript);
  }
}
