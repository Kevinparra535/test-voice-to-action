import { makeAutoObservable, runInAction } from 'mobx';

import { VoiceIntent, VoiceSessionState } from '../models/VoiceIntent';
import { VoicePipeline } from '../pipeline/VoicePipeline';
import { ActionResult } from '../types';

type ICalls = 'processTranscript';

const AUTO_DISMISS_MS = 2000;

/**
 * Observable ViewModel that manages the voice interaction state machine.
 * No Inversify — instantiated by VoiceProvider via plain constructor injection.
 */
export class VoiceViewModel {
  // ── State ─────────────────────────────────────────────────────────────────
  isProcessTranscriptLoading = false;
  isProcessTranscriptError: string | null = null;

  lastTranscript = '';
  lastIntent: VoiceIntent | null = null;
  lastConfirmation = '';
  sessionState: VoiceSessionState = 'idle';
  isOverlayVisible = false;

  private autoDismissTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private pipeline: VoicePipeline,
    private onAction: (intent: VoiceIntent) => Promise<ActionResult>,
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
      await this.pipeline.startListening();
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
      const transcript = await this.pipeline.stopListening();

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
    this.pipeline.stopListening().catch(() => {});
  }

  dismissOverlay(): void {
    this.clearAutoDismiss();
    this.pipeline.stopListening().catch(() => {});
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
      const intent = await this.pipeline.interpret(transcript);

      runInAction(() => {
        this.lastIntent = intent;
      });

      // Cancel closes the overlay immediately
      if (intent.action === 'cancel') {
        this.dismissOverlay();
        this.updateLoadingState(false, null, 'processTranscript');
        return;
      }

      const result = await this.onAction(intent);

      runInAction(() => {
        this.lastConfirmation = result.message;
        this.sessionState = 'speaking';
      });

      await this.pipeline.speak(result.message);

      runInAction(() => {
        this.sessionState = 'idle';
      });

      this.updateLoadingState(false, null, 'processTranscript');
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

  private updateLoadingState(isLoading: boolean, error: string | null, _type: ICalls) {
    runInAction(() => {
      this.isProcessTranscriptLoading = isLoading;
      this.isProcessTranscriptError = error;
    });
  }

  private handleError(error: unknown, type: ICalls) {
    const errorMessage = `Error in ${type}: ${
      error instanceof Error ? error.message : String(error)
    }`;
    console.error('[VoiceViewModel]', errorMessage);
    this.updateLoadingState(false, errorMessage, type);
  }
}
