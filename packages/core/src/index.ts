// Provider
export { VoiceProvider } from './provider/VoiceProvider';
export { useVoice } from './provider/useVoice';
export { useVoiceTheme } from './provider/useVoiceTheme';

// Types
export type {
  STTAdapter,
  LLMAdapter,
  TTSAdapter,
  WebViewAdapter,
  VoiceProviderConfig,
  ActionResult,
  ScreenContext,
  IntentSchema,
  VoiceTheme,
} from './types';
export type { VoiceIntent, VoiceSessionState } from './models/VoiceIntent';

// Built-in adapters (defaults)
export { RegexIntentParser } from './pipeline/RegexIntentParser';
export { ExpoTTSAdapter } from './tts/ExpoTTSAdapter';

// Pipeline (advanced usage)
export { VoicePipeline } from './pipeline/VoicePipeline';
export { VoiceViewModel } from './viewmodel/VoiceViewModel';

// Theme
export { defaultTheme } from './theme/defaultTheme';
