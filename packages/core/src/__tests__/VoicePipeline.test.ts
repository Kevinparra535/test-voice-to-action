import { VoicePipeline } from '../pipeline/VoicePipeline';
import { LLMAdapter, STTAdapter, TTSAdapter } from '../types';

describe('VoicePipeline', () => {
  let mockSTT: STTAdapter;
  let mockLLM: jest.Mocked<LLMAdapter>;
  let mockTTS: jest.Mocked<TTSAdapter>;
  let pipeline: VoicePipeline;

  beforeEach(() => {
    mockSTT = {
      start: jest.fn().mockResolvedValue(undefined),
      stop: jest.fn().mockResolvedValue(undefined),
      onFinal: jest.fn(),
      onError: jest.fn(),
    };

    mockLLM = {
      interpret: jest.fn().mockResolvedValue({ action: 'navigate', screen: 'Home' }),
    };

    mockTTS = {
      speak: jest.fn().mockResolvedValue(undefined),
      stop: jest.fn().mockResolvedValue(undefined),
    };

    pipeline = new VoicePipeline(mockSTT, mockLLM, mockTTS);
  });

  // ── startListening ──────────────────────────────────────────────────────

  describe('startListening()', () => {
    it('should delegate to STT adapter start', async () => {
      await pipeline.startListening();
      expect(mockSTT.start).toHaveBeenCalled();
    });
  });

  // ── stopListening ───────────────────────────────────────────────────────

  describe('stopListening()', () => {
    it('should resolve with transcript when STT fires onFinal', async () => {
      // Override stop to simulate STT firing onFinal
      mockSTT.stop = jest.fn().mockImplementation(async () => {
        // Pipeline wires onFinal to resolve the promise
        mockSTT.onFinal('hola mundo');
      });

      pipeline = new VoicePipeline(mockSTT, mockLLM, mockTTS);
      const transcript = await pipeline.stopListening();
      expect(transcript).toBe('hola mundo');
    });

    it('should resolve with empty string when STT fires onError', async () => {
      mockSTT.stop = jest.fn().mockImplementation(async () => {
        mockSTT.onError(new Error('mic failed'));
      });

      pipeline = new VoicePipeline(mockSTT, mockLLM, mockTTS);
      const transcript = await pipeline.stopListening();
      expect(transcript).toBe('');
    });

    it('should resolve with empty string when stop() rejects', async () => {
      mockSTT.stop = jest.fn().mockRejectedValue(new Error('stop failed'));

      pipeline = new VoicePipeline(mockSTT, mockLLM, mockTTS);
      const transcript = await pipeline.stopListening();
      expect(transcript).toBe('');
    });
  });

  // ── interpret ───────────────────────────────────────────────────────────

  describe('interpret()', () => {
    it('should delegate to LLM adapter', async () => {
      const intent = await pipeline.interpret('ir a Home');
      expect(mockLLM.interpret).toHaveBeenCalledWith('ir a Home', undefined);
      expect(intent).toEqual({ action: 'navigate', screen: 'Home' });
    });

    it('should pass screen context when provided', async () => {
      const ctx = { screenName: 'Home', elements: [] };
      await pipeline.interpret('leer pantalla', ctx);
      expect(mockLLM.interpret).toHaveBeenCalledWith('leer pantalla', ctx);
    });
  });

  // ── speak ───────────────────────────────────────────────────────────────

  describe('speak()', () => {
    it('should delegate to TTS adapter', async () => {
      await pipeline.speak('Navegando a Home');
      expect(mockTTS.speak).toHaveBeenCalledWith('Navegando a Home', undefined);
    });

    it('should do nothing when TTS is not provided', async () => {
      const pipelineNoTTS = new VoicePipeline(mockSTT, mockLLM);
      await expect(pipelineNoTTS.speak('test')).resolves.toBeUndefined();
    });
  });
});
