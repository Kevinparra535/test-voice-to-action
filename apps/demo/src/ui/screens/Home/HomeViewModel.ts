import { injectable } from 'inversify';
import { makeAutoObservable, runInAction } from 'mobx';

import Logger from '@/ui/utils/Logger';

type ICalls = 'initialize';

@injectable()
export class HomeViewModel {
  // ── State ─────────────────────────────────────────────────────────────────
  isInitializeLoading: boolean = false;
  isInitializeError: string | null = null;
  isInitializeResponse: boolean = false;

  greeting: string = '';

  private logger = new Logger('HomeViewModel');

  constructor() {
    makeAutoObservable(this);
  }

  // ── Computed ──────────────────────────────────────────────────────────────

  get isLoaded(): boolean {
    return !this.isInitializeLoading && this.isInitializeResponse;
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  async initialize(): Promise<void> {
    this.updateLoadingState(true, null, 'initialize');
    try {
      // Simulate async initialization (e.g. fetching user data)
      await new Promise<void>(resolve => setTimeout(resolve, 300));
      runInAction(() => {
        this.greeting = 'Bienvenido 👋';
        this.isInitializeResponse = true;
      });
      this.updateLoadingState(false, null, 'initialize');
    } catch (error) {
      this.handleError(error, 'initialize');
    }
  }

  reset(): void {
    runInAction(() => {
      this.isInitializeLoading = false;
      this.isInitializeError = null;
      this.isInitializeResponse = false;
      this.greeting = '';
    });
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private updateLoadingState(isLoading: boolean, error: string | null, type: ICalls) {
    runInAction(() => {
      switch (type) {
        case 'initialize':
          this.isInitializeLoading = isLoading;
          this.isInitializeError = error;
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
