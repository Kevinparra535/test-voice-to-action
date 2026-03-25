import { VoiceIntent } from '@/domain/models/VoiceIntent';
import { ActionDispatcher } from '@/domain/services/ActionDispatcher';
import { VoiceService } from '@/domain/services/VoiceService';
import { ProcessVoiceCommandUseCase } from '@/domain/useCases/ProcessVoiceCommand';
import { VoiceViewModel } from '@/ui/viewModels/VoiceViewModel';

describe('VoiceViewModel', () => {
  let viewModel: VoiceViewModel;
  let mockVoiceService: jest.Mocked<VoiceService>;
  let mockProcessVoiceCommand: jest.Mocked<ProcessVoiceCommandUseCase>;
  let mockActionDispatcher: jest.Mocked<ActionDispatcher>;

  beforeEach(() => {
    jest.useFakeTimers();

    mockVoiceService = {
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(''),
      parseIntent: jest.fn(),
      speak: jest.fn().mockResolvedValue(undefined),
    };

    mockProcessVoiceCommand = {
      run: jest.fn(),
    } as unknown as jest.Mocked<ProcessVoiceCommandUseCase>;

    mockActionDispatcher = {
      execute: jest.fn().mockResolvedValue('Acción ejecutada'),
    };

    viewModel = new VoiceViewModel(
      mockVoiceService,
      mockProcessVoiceCommand,
      mockActionDispatcher,
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // ── Initial state ──────────────────────────────────────────────────────────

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

  // ── startListening ─────────────────────────────────────────────────────────

  describe('startListening()', () => {
    it('should set sessionState to listening and show overlay', async () => {
      await viewModel.startListening();
      expect(viewModel.sessionState).toBe('listening');
      expect(viewModel.isOverlayVisible).toBe(true);
      expect(viewModel.isActive).toBe(true);
    });

    it('should call voiceService.startListening', async () => {
      await viewModel.startListening();
      expect(mockVoiceService.startListening).toHaveBeenCalled();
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

  // ── stopAndProcess ─────────────────────────────────────────────────────────

  describe('stopAndProcess()', () => {
    it('should process transcript from voiceService', async () => {
      const mockIntent: VoiceIntent = { action: 'navigate', screen: 'Home' };
      mockVoiceService.stopListening.mockResolvedValue('ir a Home');
      mockProcessVoiceCommand.run.mockReturnValue(mockIntent);
      mockActionDispatcher.execute.mockResolvedValue('Navegando a Home');

      await viewModel.stopAndProcess();

      expect(viewModel.lastTranscript).toBe('ir a Home');
      expect(viewModel.lastIntent).toEqual(mockIntent);
      expect(viewModel.lastConfirmation).toBe('Navegando a Home');
    });

    it('should show message when no transcript received', async () => {
      mockVoiceService.stopListening.mockResolvedValue('');

      await viewModel.stopAndProcess();

      expect(viewModel.lastConfirmation).toBe('No escuché nada, intenta de nuevo');
      expect(mockProcessVoiceCommand.run).not.toHaveBeenCalled();
    });
  });

  // ── handleFabPress ─────────────────────────────────────────────────────────

  describe('handleFabPress()', () => {
    it('should start listening when overlay not visible', () => {
      viewModel.handleFabPress();
      expect(viewModel.sessionState).toBe('listening');
      expect(viewModel.isOverlayVisible).toBe(true);
    });

    it('should stop and process when listening', async () => {
      await viewModel.startListening();
      mockVoiceService.stopListening.mockResolvedValue('');

      viewModel.handleFabPress();

      expect(viewModel.sessionState).toBe('processing');
    });

    it('should dismiss overlay when visible but not listening', async () => {
      viewModel.isOverlayVisible = true;
      viewModel.sessionState = 'idle';

      viewModel.handleFabPress();

      expect(viewModel.isOverlayVisible).toBe(false);
    });
  });

  // ── dismissOverlay ─────────────────────────────────────────────────────────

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

  // ── processTranscript() ────────────────────────────────────────────────────

  describe('processTranscript()', () => {
    const mockIntent: VoiceIntent = { action: 'navigate', screen: 'Home' };

    beforeEach(() => {
      mockProcessVoiceCommand.run.mockReturnValue(mockIntent);
      mockActionDispatcher.execute.mockResolvedValue('Navegando a Home');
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

    it('should call voiceService.speak with confirmation', async () => {
      await viewModel.processTranscript('ir a Home');
      expect(mockVoiceService.speak).toHaveBeenCalledWith('Navegando a Home');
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
      mockProcessVoiceCommand.run.mockReturnValue(cancelIntent);

      viewModel.isOverlayVisible = true;
      await viewModel.processTranscript('cancelar');

      expect(viewModel.isOverlayVisible).toBe(false);
      expect(mockActionDispatcher.execute).not.toHaveBeenCalled();
    });

    it('should handle errors and set error state', async () => {
      mockActionDispatcher.execute.mockRejectedValue(new Error('dispatch failed'));

      await viewModel.processTranscript('ir a Home');

      expect(viewModel.isProcessTranscriptLoading).toBe(false);
      expect(viewModel.isProcessTranscriptError).toContain('dispatch failed');
      expect(viewModel.sessionState).toBe('idle');
    });

    it('should handle non-Error thrown values', async () => {
      mockActionDispatcher.execute.mockRejectedValue('string error');

      await viewModel.processTranscript('ir a Home');

      expect(viewModel.isProcessTranscriptError).toContain('string error');
    });
  });

  // ── reset() ────────────────────────────────────────────────────────────────

  describe('reset()', () => {
    it('should reset all state back to defaults', async () => {
      const mockIntent: VoiceIntent = { action: 'confirm' };
      mockProcessVoiceCommand.run.mockReturnValue(mockIntent);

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
