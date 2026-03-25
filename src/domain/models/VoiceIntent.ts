export type VoiceIntent =
  | { action: 'navigate'; screen: string }
  | { action: 'tap'; label: string }
  | { action: 'fill'; field: string; value: string }
  | { action: 'confirm' }
  | { action: 'cancel' }
  | { action: 'read_screen' }
  | { action: 'change_greeting'; value: string }
  | { action: 'unknown'; utterance: string };

export type VoiceSessionState = 'idle' | 'listening' | 'processing' | 'speaking';
