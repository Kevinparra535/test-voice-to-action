# @rn-voice-a11y/core

> Core provider, pipeline, and UI components for the rn-voice-a11y voice accessibility system.

## Install

```bash
npm install @rn-voice-a11y/core

# Peer dependencies (your app likely already has these)
npm install react react-native mobx mobx-react-lite

# Optional: for built-in TTS
npm install expo-speech

# Optional: for built-in icons (VoiceFAB/VoiceOverlay)
# @expo/vector-icons is included with Expo by default
```

## Usage

### Minimal setup (3 lines)

```tsx
import { VoiceProvider } from '@rn-voice-a11y/core';
import { WhisperAdapter } from '@rn-voice-a11y/stt-whisper';

function App() {
  return (
    <VoiceProvider
      stt={new WhisperAdapter({ model: 'base.es' })}
      onAction={async (intent) => {
        console.log('Voice intent:', intent);
        return { message: 'Done', success: true };
      }}
    >
      <MyApp />
    </VoiceProvider>
  );
}
```

This adds a floating mic button and voice overlay to your app automatically.

### Full setup with LLM + theme

```tsx
import { VoiceProvider } from '@rn-voice-a11y/core';
import { WhisperAdapter } from '@rn-voice-a11y/stt-whisper';
import { GeminiNanoAdapter } from '@rn-voice-a11y/llm-gemini';

const myIntents = {
  screens: ['Home', 'Transfers', 'Payments', 'Profile'],
  actions: ['confirm', 'cancel', 'read_screen'],
};

function App() {
  const onAction = useCallback(async (intent) => {
    switch (intent.action) {
      case 'navigate':
        navigationRef.navigate(intent.screen);
        return { message: `Navigating to ${intent.screen}`, success: true };
      case 'tap':
        // Find and press the button
        return { message: `Tapping ${intent.label}`, success: true };
      case 'fill':
        // Fill the input field
        return { message: `Typing "${intent.value}" in ${intent.field}`, success: true };
      case 'read_screen':
        return { message: describeCurrentScreen(), success: true };
      default:
        return { message: 'Unknown command', success: false };
    }
  }, []);

  return (
    <VoiceProvider
      stt={new WhisperAdapter({ model: 'base.es' })}
      llm={new GeminiNanoAdapter({ schema: myIntents })}
      onAction={onAction}
      locale="es-CO"
      theme={{
        colors: {
          primary: '#E63946',
          background: '#1D3557',
        },
      }}
    >
      <NavigationContainer>
        <AppStack />
      </NavigationContainer>
    </VoiceProvider>
  );
}
```

## API Reference

### `<VoiceProvider>`

The root provider component. Renders `VoiceFAB` and `VoiceOverlay` automatically.

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| `stt` | `STTAdapter` | Yes | — | Speech-to-text adapter instance |
| `llm` | `LLMAdapter` | No | `RegexIntentParser` | Intent parsing adapter |
| `tts` | `TTSAdapter` | No | `ExpoTTSAdapter` | Text-to-speech adapter |
| `onAction` | `(intent: VoiceIntent) => Promise<ActionResult>` | Yes | — | Your business logic handler |
| `theme` | `Partial<VoiceTheme>` | No | Dark banking theme | UI customization |
| `locale` | `string` | No | `'es-CO'` | Language for TTS |
| `children` | `ReactNode` | Yes | — | Your app |

### `useVoice()`

Hook to access the `VoiceViewModel` from any component inside `<VoiceProvider>`.

```tsx
import { useVoice } from '@rn-voice-a11y/core';

function MyComponent() {
  const voice = useVoice();

  return (
    <View>
      <Text>State: {voice.sessionState}</Text>
      <Text>Last transcript: {voice.lastTranscript}</Text>
      <Button onPress={() => voice.startListening()} title="Listen" />
    </View>
  );
}
```

**VoiceViewModel properties:**

| Property | Type | Description |
|---|---|---|
| `sessionState` | `'idle' \| 'listening' \| 'processing' \| 'speaking'` | Current state |
| `isActive` | `boolean` | `true` when not idle |
| `isOverlayVisible` | `boolean` | Whether overlay is shown |
| `lastTranscript` | `string` | Last recognized text |
| `lastIntent` | `VoiceIntent \| null` | Last parsed intent |
| `lastConfirmation` | `string` | Last action result message |
| `isProcessTranscriptLoading` | `boolean` | Processing in progress |
| `isProcessTranscriptError` | `string \| null` | Last error message |

**VoiceViewModel methods:**

| Method | Description |
|---|---|
| `startListening()` | Begin listening for voice input |
| `stopAndProcess()` | Stop listening and process the transcript |
| `dismissOverlay()` | Close the voice overlay |
| `handleFabPress()` | Toggle listening (used by VoiceFAB internally) |
| `processTranscript(text)` | Manually process a text command |
| `reset()` | Reset all state |

### `useVoiceTheme()`

Hook to access the resolved `VoiceTheme` (defaults merged with your overrides).

```tsx
import { useVoiceTheme } from '@rn-voice-a11y/core';

function MyVoiceWidget() {
  const theme = useVoiceTheme();
  return <View style={{ backgroundColor: theme.colors.primary }} />;
}
```

## Interfaces

### `STTAdapter`

```typescript
interface STTAdapter {
  start(): Promise<void>;
  stop(): Promise<void>;
  onPartial?: (text: string, confidence: number) => void;
  onFinal: (text: string) => void;
  onError: (err: Error) => void;
}
```

### `LLMAdapter`

```typescript
interface LLMAdapter {
  interpret(utterance: string, context?: ScreenContext): Promise<VoiceIntent>;
  onToken?: (token: string) => void;
}
```

### `TTSAdapter`

```typescript
interface TTSAdapter {
  speak(text: string, locale?: string): Promise<void>;
  stop(): Promise<void>;
}
```

### `VoiceIntent`

```typescript
type VoiceIntent =
  | { action: 'navigate'; screen: string }
  | { action: 'tap'; label: string }
  | { action: 'fill'; field: string; value: string }
  | { action: 'confirm' }
  | { action: 'cancel' }
  | { action: 'read_screen' }
  | { action: 'unknown'; utterance: string };
```

### `ActionResult`

```typescript
interface ActionResult {
  message: string;   // Spoken back to the user via TTS
  success: boolean;
}
```

### `VoiceTheme`

```typescript
interface VoiceTheme {
  colors: {
    primary: string;          // Accent color (FAB, active states)
    error: string;            // Listening state color
    background: string;       // Overlay background
    surface: string;          // Card backgrounds
    border: string;           // Overlay border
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
  spacing: { xs; sm; md; lg; xl };
  borderRadius: { sm; lg };
  fab: { size: number; shadow?: ViewStyle };
}
```

## Built-in Defaults

| Component | Default | Override via |
|---|---|---|
| LLM | `RegexIntentParser` (regex, Spanish + English) | `llm` prop |
| TTS | `ExpoTTSAdapter` (expo-speech) | `tts` prop |
| Theme | Dark banking theme (#0A1628 bg, #2D7EF8 accent) | `theme` prop |
| Locale | `es-CO` | `locale` prop |

## Adapters

| Package | For | Peer dep |
|---|---|---|
| `@rn-voice-a11y/stt-cloud` | Cloud STT | `expo-speech-recognition` |
| `@rn-voice-a11y/stt-whisper` | On-device STT | `whisper.rn` |
| `@rn-voice-a11y/llm-gemini` | Gemini Nano | Android AICore |
| `@rn-voice-a11y/llm-llama` | Phi-3 / Llama 3.2 | `llama.rn` |
| `@rn-voice-a11y/webview` | WebView screens | `react-native-webview` |

## Peer Dependencies

| Dependency | Required | Notes |
|---|---|---|
| `react` >= 18 | Yes | |
| `react-native` >= 0.72 | Yes | |
| `mobx` >= 6 | Yes | VoiceViewModel reactivity |
| `mobx-react-lite` >= 4 | Yes | observer() in VoiceFAB/VoiceOverlay |
| `expo-speech` >= 12 | Optional | Only if using built-in ExpoTTSAdapter |
| `@expo/vector-icons` | Optional | Only if using built-in VoiceFAB/VoiceOverlay icons |

## License

MIT
