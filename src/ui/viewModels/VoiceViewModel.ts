import { inject, injectable } from 'inversify';
import { makeAutoObservable, runInAction } from 'mobx';

import { TYPES } from '@/config/types';
import { VoiceIntent, VoiceSessionState } from '@/domain/models/VoiceIntent';
import { ActionDispatcher } from '@/domain/services/ActionDispatcher';
import { VoiceService } from '@/domain/services/VoiceService';
import { ProcessVoiceCommandUseCase } from '@/domain/useCases/ProcessVoiceCommand';
import Logger from '@/ui/utils/Logger';

type ICalls = 'processTranscript';

const AUTO_DISMISS_MS = 2000;

@injectable()
export class VoiceViewModel {
  // ── State ─────────────────────────────────────────────────────────────────
  isProcessTranscriptLoading: boolean = false;
  isProcessTranscriptError: string | null = null;

  lastTranscript: string = '';
  lastIntent: VoiceIntent | null = null;
  lastConfirmation: string = '';
  sessionState: VoiceSessionState = 'idle';
  isOverlayVisible: boolean = false;

  private logger = new Logger('VoiceViewModel');
  private autoDismissTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    @inject(TYPES.VoiceService) private voiceService: VoiceService,
    @inject(TYPES.ProcessVoiceCommand) private processVoiceCommand: ProcessVoiceCommandUseCase,
    @inject(TYPES.ActionDispatcher) private actionDispatcher: ActionDispatcher,
  ) {
    makeAutoObservable(this);
  }

  // ── Computed ──────────────────────────────────────────────────────────────

  get isActive(): boolean {
    return this.sessionState !== 'idle';
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  async startListening(): Promise<void> {
    this.clearAutoDismiss();
    runInAction(() => {
      this.sessionState = 'listening';
      this.isOverlayVisible = true;
      this.lastIntent = null;
      this.lastConfirmation = '';
      this.lastTranscript = '';
      this.isProcessTranscriptError = null;
    });

    try {
      await this.voiceService.startListening();
    } catch (error) {
      this.handleError(error, 'processTranscript');
      runInAction(() => {
        this.sessionState = 'idle';
      });
    }
  }

  async stopAndProcess(): Promise<void> {
    runInAction(() => {
      this.sessionState = 'processing';
    });

    try {
      const transcript = await this.voiceService.stopListening();

      if (transcript.trim()) {
        await this.processTranscript(transcript.trim());
      } else {
        runInAction(() => {
          this.sessionState = 'idle';
          this.lastConfirmation = 'No escuché nada, intenta de nuevo';
        });
        this.scheduleAutoDismiss();
      }
    } catch (error) {
      this.handleError(error, 'processTranscript');
      runInAction(() => {
        this.sessionState = 'idle';
      });
    }
  }

  stopListening(): void {
    this.sessionState = 'idle';
    this.voiceService.stopListening();
  }

  dismissOverlay(): void {
    this.clearAutoDismiss();
    // Stop any active listening
    this.voiceService.stopListening().catch(() => {});
    runInAction(() => {
      this.isOverlayVisible = false;
      this.lastIntent = null;
      this.lastConfirmation = '';
      this.lastTranscript = '';
      this.sessionState = 'idle';
    });
  }

  handleFabPress(): void {
    if (this.sessionState === 'listening') {
      this.stopAndProcess();
    } else if (this.isOverlayVisible) {
      this.dismissOverlay();
    } else {
      this.startListening();
    }
  }

  async processTranscript(transcript: string): Promise<void> {
    this.updateLoadingState(true, null, 'processTranscript');
    this.clearAutoDismiss();
    runInAction(() => {
      this.sessionState = 'processing';
      this.lastTranscript = transcript;
    });

    try {
      const intent = this.processVoiceCommand.run(transcript);

      runInAction(() => {
        this.lastIntent = intent;
      });

      // Cancel cierra el overlay inmediatamente
      if (intent.action === 'cancel') {
        this.dismissOverlay();
        this.updateLoadingState(false, null, 'processTranscript');
        return;
      }

      const confirmation = await this.actionDispatcher.execute(intent);

      runInAction(() => {
        this.lastConfirmation = confirmation;
        this.sessionState = 'speaking';
      });

      await this.voiceService.speak(confirmation);

      runInAction(() => {
        this.sessionState = 'idle';
      });

      this.updateLoadingState(false, null, 'processTranscript');

      // Auto-cerrar el overlay después de mostrar el resultado
      this.scheduleAutoDismiss();
    } catch (error) {
      this.handleError(error, 'processTranscript');
      runInAction(() => {
        this.sessionState = 'idle';
      });
    }
  }

  reset(): void {
    this.clearAutoDismiss();
    runInAction(() => {
      this.isProcessTranscriptLoading = false;
      this.isProcessTranscriptError = null;
      this.lastTranscript = '';
      this.lastIntent = null;
      this.lastConfirmation = '';
      this.sessionState = 'idle';
      this.isOverlayVisible = false;
    });
  }

  // ── Auto-dismiss ────────────────────────────────────────────────────────

  private scheduleAutoDismiss(): void {
    this.clearAutoDismiss();
    this.autoDismissTimer = setTimeout(() => {
      this.dismissOverlay();
    }, AUTO_DISMISS_MS);
  }

  private clearAutoDismiss(): void {
    if (this.autoDismissTimer) {
      clearTimeout(this.autoDismissTimer);
      this.autoDismissTimer = null;
    }
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private updateLoadingState(isLoading: boolean, error: string | null, type: ICalls) {
    runInAction(() => {
      switch (type) {
        case 'processTranscript':
          this.isProcessTranscriptLoading = isLoading;
          this.isProcessTranscriptError = error;
          break;
      }
    });
  }

  private handleError(error: unknown, type: ICalls) {
    const errorMessage = `Error in ${type}: ${
      error instanceof Error ? error.message : String(error)
    }`;
    this.logger.error(errorMessage);
    this.updateLoadingState(false, errorMessage, type);
  }
}
