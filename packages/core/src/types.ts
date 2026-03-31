import { TextStyle, ViewStyle } from 'react-native';

import { VoiceIntent } from './models/VoiceIntent';

// ── Adapter interfaces ──────────────────────────────────────────────────────

/** Speech-to-text adapter — any STT engine must implement this */
export interface STTAdapter {
  start(): Promise<void>;
  stop(): Promise<void>;
  onPartial?: (text: string, confidence: number) => void;
  onFinal: (text: string) => void;
  onError: (err: Error) => void;
}

/** LLM / intent-parsing adapter — maps utterances to structured intents */
export interface LLMAdapter {
  interpret(utterance: string, context?: ScreenContext): Promise<VoiceIntent>;
  onToken?: (token: string) => void;
}

/** Text-to-speech adapter */
export interface TTSAdapter {
  speak(text: string, locale?: string): Promise<void>;
  stop(): Promise<void>;
}

/** WebView bridge adapter (optional) */
export interface WebViewAdapter {
  inject(js: string): void;
  onMessage: (msg: string) => void;
}

// ── Result & context types ──────────────────────────────────────────────────

/** Result returned by the host app's onAction callback */
export interface ActionResult {
  message: string;
  success: boolean;
}

/** Screen context provided to the LLM for intent resolution */
export interface ScreenContext {
  screenName: string;
  elements?: Array<{ type: string; label: string; testID?: string }>;
}

/** Schema of allowed intents — the host app defines this, not the package */
export interface IntentSchema {
  screens?: string[];
  actions?: string[];
  custom?: Record<string, unknown>;
}

// ── Theme ───────────────────────────────────────────────────────────────────

export interface VoiceTheme {
  colors: {
    primary: string;
    error: string;
    background: string;
    surface: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    inputBackground: string;
    inputBorder: string;
  };
  fonts: {
    heading: TextStyle;
    body: TextStyle;
    bodyBold: TextStyle;
    small: TextStyle;
    input: TextStyle;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    sm: number;
    lg: number;
  };
  fab: {
    size: number;
    shadow?: ViewStyle;
  };
}

// ── Provider config ─────────────────────────────────────────────────────────

export interface VoiceProviderConfig {
  stt: STTAdapter;
  llm?: LLMAdapter;
  tts?: TTSAdapter;
  onAction: (intent: VoiceIntent) => Promise<ActionResult>;
  theme?: Partial<VoiceTheme>;
  locale?: string;
}
