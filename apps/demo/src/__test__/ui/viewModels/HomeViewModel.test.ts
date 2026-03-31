import { HomeViewModel } from '@/ui/screens/Home/HomeViewModel';

describe('HomeViewModel', () => {
  let viewModel: HomeViewModel;

  beforeEach(() => {
    viewModel = new HomeViewModel();
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should have correct default state', () => {
      expect(viewModel.isInitializeLoading).toBe(false);
      expect(viewModel.isInitializeError).toBeNull();
      expect(viewModel.isInitializeResponse).toBe(false);
      expect(viewModel.greeting).toBe('');
    });

    it('isLoaded should be false when not initialized', () => {
      expect(viewModel.isLoaded).toBe(false);
    });
  });

  // ── initialize() ───────────────────────────────────────────────────────────

  describe('initialize()', () => {
    it('should set loading during initialization', () => {
      const initPromise = viewModel.initialize();
      expect(viewModel.isInitializeLoading).toBe(true);
      return initPromise;
    });

    it('should set greeting and isInitializeResponse on success', async () => {
      await viewModel.initialize();

      expect(viewModel.isInitializeLoading).toBe(false);
      expect(viewModel.isInitializeError).toBeNull();
      expect(viewModel.isInitializeResponse).toBe(true);
      expect(viewModel.greeting).toBe('Bienvenido 👋');
    });

    it('isLoaded should be true after successful initialization', async () => {
      await viewModel.initialize();
      expect(viewModel.isLoaded).toBe(true);
    });

    it('should handle errors and set error state', async () => {
      // Force failure by overriding the internal async step
      const error = new Error('Network failure');
      jest.spyOn(global, 'setTimeout').mockImplementationOnce((_fn, _delay) => {
        throw error;
      });

      await viewModel.initialize();

      expect(viewModel.isInitializeLoading).toBe(false);
      expect(viewModel.isInitializeError).toContain('Network failure');
      expect(viewModel.isInitializeResponse).toBe(false);
    });

    it('should handle non-Error thrown values', async () => {
      jest.spyOn(global, 'setTimeout').mockImplementationOnce(() => {
        throw 'string error';
      });

      await viewModel.initialize();

      expect(viewModel.isInitializeError).toContain('string error');
    });
  });

  // ── reset() ────────────────────────────────────────────────────────────────

  describe('reset()', () => {
    it('should reset all state back to defaults', async () => {
      await viewModel.initialize();
      expect(viewModel.isLoaded).toBe(true);

      viewModel.reset();

      expect(viewModel.isInitializeLoading).toBe(false);
      expect(viewModel.isInitializeError).toBeNull();
      expect(viewModel.isInitializeResponse).toBe(false);
      expect(viewModel.greeting).toBe('');
      expect(viewModel.isLoaded).toBe(false);
    });
  });
});
