export const TYPES = {
  // ── ViewModels ────────────────────────────────────────────────────────────
  HomeViewModel: Symbol.for('HomeViewModel'),
  VoiceViewModel: Symbol.for('VoiceViewModel'),

  // ── UseCases ─────────────────────────────────────────────────────────────
  ProcessVoiceCommand: Symbol.for('ProcessVoiceCommand'),

  // ── Repositories ─────────────────────────────────────────────────────────
  // (add repository symbols here as features grow)

  // ── Services ─────────────────────────────────────────────────────────────
  VoiceService: Symbol.for('VoiceService'),
  ActionDispatcher: Symbol.for('ActionDispatcher'),
};
