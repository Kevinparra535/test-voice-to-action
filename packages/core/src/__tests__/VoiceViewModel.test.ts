import { VoiceIntent } from '../models/VoiceIntent';
import { VoicePipeline } from '../pipeline/VoicePipeline';
import { ActionResult } from '../types';
import { VoiceViewModel } from '../viewmodel/VoiceViewModel';

describe('VoiceViewModel', () => {
  let viewModel: VoiceViewModel;
  let mockPipeline: jest.Mocked<VoicePipeline>;
  let mockOnAction: jest.MockedFunction<(intent: VoiceIntent) => Promise<ActionResult>>;

  beforeEach(() => {
    jest.useFakeTimers();

    mockPipeline = {
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(''),
      interpret: jest.fn().mockResolvedValue({ action: 'navigate', screen: 'Home' }),
      speak: jest.fn().mockResolvedValue(undefined),
      stopSpeaking: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<VoicePipeline>;

    mockOnAction = jest
      .fn()
      .mockResolvedValue({ message: 'Acción ejecutada', success: true });

    viewModel = new VoiceViewModel(mockPipeline, mockOnAction);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // ── Initial state ──────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should have correct default state', () => {
      expect(viewModel.isProcessTranscriptLoading).toBe(false);
      expect(viewModel.isProcessTranscriptError).toBeNull();
      expect(viewModel.lastTranscript).toBe('');
      expect(viewModel.lastIntent).toBeNull();
      expect(viewModel.lastConfirmation).toBe('');
      expect(viewModel.sessionState).toBe('idle');
      expect(viewModel.isOverlayVisible).toBe(false);
    });

    it('isActive should be false when idle', () => {
      expect(viewModel.isActive).toBe(false);
    });
  });

  // ── startListening ─────────────────────────────────────────────────────

  describe('startListening()', () => {
    it('should set sessionState to listening and show overlay', async () => {
      await viewModel.startListening();
      expect(viewModel.sessionState).toBe('listening');
      expect(viewModel.isOverlayVisible).toBe(true);
      expect(viewModel.isActive).toBe(true);
    });

    it('should call pipeline.startListening', async () => {
      await viewModel.startListening();
      expect(mockPipeline.startListening).toHaveBeenCalled();
    });

    it('should clear previous state when starting', async () => {
      viewModel.lastTranscript = 'old';
      viewModel.lastConfirmation = 'old conf';
      await viewModel.startListening();
      expect(viewModel.lastTranscript).toBe('');
      expect(viewModel.lastConfirmation).toBe('');
      expect(viewModel.lastIntent).toBeNull();
    });
  });

  // ── stopAndProcess ─────────────────────────────────────────────────────

  describe('stopAndProcess()', () => {
    it('should process transcript from pipeline', async () => {
      const mockIntent: VoiceIntent = { action: 'navigate', screen: 'Home' };
      mockPipeline.stopListening.mockResolvedValue('ir a Home');
      mockPipeline.interpret.mockResolvedValue(mockIntent);
      mockOnAction.mockResolvedValue({ message: 'Navegando a Home', success: true });

      await viewModel.stopAndProcess();

      expect(viewModel.lastTranscript).toBe('ir a Home');
      expect(viewModel.lastIntent).toEqual(mockIntent);
      expect(viewModel.lastConfirmation).toBe('Navegando a Home');
    });

    it('should show message when no transcript received', async () => {
      mockPipeline.stopListening.mockResolvedValue('');

      await viewModel.stopAndProcess();

      expect(viewModel.lastConfirmation).toBe('No escuché nada, intenta de nuevo');
      expect(mockPipeline.interpret).not.toHaveBeenCalled();
    });
  });

  // ── handleFabPress ─────────────────────────────────────────────────────

  describe('handleFabPress()', () => {
    it('should start listening when overlay not visible', () => {
      viewModel.handleFabPress();
      expect(viewModel.sessionState).toBe('listening');
      expect(viewModel.isOverlayVisible).toBe(true);
    });

    it('should stop and process when listening', async () => {
      await viewModel.startListening();
      mockPipeline.stopListening.mockResolvedValue('');

      viewModel.handleFabPress();

      expect(viewModel.sessionState).toBe('processing');
    });

    it('should dismiss overlay when visible but not listening', () => {
      viewModel.isOverlayVisible = true;
      viewModel.sessionState = 'idle';

      viewModel.handleFabPress();

      expect(viewModel.isOverlayVisible).toBe(false);
    });
  });

  // ── dismissOverlay ─────────────────────────────────────────────────────

  describe('dismissOverlay()', () => {
    it('should hide overlay and clear state', async () => {
      await viewModel.startListening();
      viewModel.dismissOverlay();

      expect(viewModel.isOverlayVisible).toBe(false);
      expect(viewModel.lastIntent).toBeNull();
      expect(viewModel.lastConfirmation).toBe('');
      expect(viewModel.sessionState).toBe('idle');
    });
  });

  // ── processTranscript() ────────────────────────────────────────────────

  describe('processTranscript()', () => {
    const mockIntent: VoiceIntent = { action: 'navigate', screen: 'Home' };

    beforeEach(() => {
      mockPipeline.interpret.mockResolvedValue(mockIntent);
      mockOnAction.mockResolvedValue({ message: 'Navegando a Home', success: true });
    });

    it('should set loading during processing', () => {
      const promise = viewModel.processTranscript('ir a Home');
      expect(viewModel.isProcessTranscriptLoading).toBe(true);
      expect(viewModel.sessionState).toBe('processing');
      return promise;
    });

    it('should process transcript and update state on success', async () => {
      await viewModel.processTranscript('ir a Home');

      expect(viewModel.lastTranscript).toBe('ir a Home');
      expect(viewModel.lastIntent).toEqual(mockIntent);
      expect(viewModel.lastConfirmation).toBe('Navegando a Home');
      expect(viewModel.isProcessTranscriptLoading).toBe(false);
      expect(viewModel.isProcessTranscriptError).toBeNull();
      expect(viewModel.sessionState).toBe('idle');
    });

    it('should call pipeline.speak with confirmation', async () => {
      await viewModel.processTranscript('ir a Home');
      expect(mockPipeline.speak).toHaveBeenCalledWith('Navegando a Home');
    });

    it('should auto-dismiss overlay after delay', async () => {
      viewModel.isOverlayVisible = true;
      await viewModel.processTranscript('ir a Home');

      expect(viewModel.isOverlayVisible).toBe(true);
      jest.advanceTimersByTime(2000);
      expect(viewModel.isOverlayVisible).toBe(false);
    });

    it('should dismiss immediately on cancel intent', async () => {
      const cancelIntent: VoiceIntent = { action: 'cancel' };
      mockPipeline.interpret.mockResolvedValue(cancelIntent);

      viewModel.isOverlayVisible = true;
      await viewModel.processTranscript('cancelar');

      expect(viewModel.isOverlayVisible).toBe(false);
      expect(mockOnAction).not.toHaveBeenCalled();
    });

    it('should handle errors and set error state', async () => {
      mockOnAction.mockRejectedValue(new Error('dispatch failed'));

      await viewModel.processTranscript('ir a Home');

      expect(viewModel.isProcessTranscriptLoading).toBe(false);
      expect(viewModel.isProcessTranscriptError).toContain('dispatch failed');
      expect(viewModel.sessionState).toBe('idle');
    });

    it('should handle non-Error thrown values', async () => {
      mockOnAction.mockRejectedValue('string error');

      await viewModel.processTranscript('ir a Home');

      expect(viewModel.isProcessTranscriptError).toContain('string error');
    });
  });

  // ── reset() ────────────────────────────────────────────────────────────

  describe('reset()', () => {
    it('should reset all state back to defaults', async () => {
      const mockIntent: VoiceIntent = { action: 'confirm' };
      mockPipeline.interpret.mockResolvedValue(mockIntent);

      await viewModel.processTranscript('confirmar');
      viewModel.reset();

      expect(viewModel.isProcessTranscriptLoading).toBe(false);
      expect(viewModel.isProcessTranscriptError).toBeNull();
      expect(viewModel.lastTranscript).toBe('');
      expect(viewModel.lastIntent).toBeNull();
      expect(viewModel.lastConfirmation).toBe('');
      expect(viewModel.sessionState).toBe('idle');
      expect(viewModel.isOverlayVisible).toBe(false);
    });
  });
});
