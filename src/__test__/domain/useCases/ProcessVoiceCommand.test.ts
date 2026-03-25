import { VoiceIntent } from '@/domain/models/VoiceIntent';
import { VoiceService } from '@/domain/services/VoiceService';
import { ProcessVoiceCommandUseCase } from '@/domain/useCases/ProcessVoiceCommand';

describe('ProcessVoiceCommandUseCase', () => {
  let useCase: ProcessVoiceCommandUseCase;
  let mockVoiceService: jest.Mocked<VoiceService>;

  beforeEach(() => {
    mockVoiceService = {
      startListening: jest.fn(),
      stopListening: jest.fn(),
      parseIntent: jest.fn(),
      speak: jest.fn(),
    };

    useCase = new ProcessVoiceCommandUseCase(mockVoiceService);
  });

  it('should delegate to voiceService.parseIntent', () => {
    const expectedIntent: VoiceIntent = { action: 'navigate', screen: 'Home' };
    mockVoiceService.parseIntent.mockReturnValue(expectedIntent);

    const result = useCase.run('ir a Home');

    expect(mockVoiceService.parseIntent).toHaveBeenCalledWith('ir a Home');
    expect(result).toEqual(expectedIntent);
  });

  it('should return unknown intent for unrecognized input', () => {
    const expectedIntent: VoiceIntent = { action: 'unknown', utterance: 'xyz' };
    mockVoiceService.parseIntent.mockReturnValue(expectedIntent);

    const result = useCase.run('xyz');

    expect(result).toEqual(expectedIntent);
  });
});
